//! Asks TikTok once a minute whether Ayoub is live and tells the website.
//! Runs on a home machine because TikTok refuses requests from Cloudflare.
//!
//! Usage: tiktok-live <site endpoint> <file holding the Authorization header>

use std::process::Command;
use std::thread::sleep;
use std::time::{Duration, Instant};

use serde_json::{Value, json};

// shortcut: TikTok has no official live-status API; this is the endpoint its own
// site uses. If it changes, nothing is sent and the site goes back to "unknown".
const ROOM_URL: &str =
    "https://www.tiktok.com/api-live/user/room/?aid=1988&uniqueId=ayoubabedrabbo&sourceType=54";
const CHECK_EVERY: Duration = Duration::from_secs(60);
/// The site forgets a status after 15 minutes. Cloudflare's free plan allows
/// 1,000 writes a day; this uses about 290.
const RESEND_AFTER: Duration = Duration::from_secs(5 * 60);

/// TikTok reports 2 while live and 4 after. Anything else is `None`, never a guess.
fn parse_room(body: &str) -> Option<Value> {
    let room: Value = serde_json::from_str(body).ok()?;
    let data = &room["data"];
    let started_at = data["liveRoom"]["startTime"].as_u64().filter(|t| *t > 0);
    match data["user"]["status"].as_u64()? {
        2 => {
            let title = data["liveRoom"]["title"].as_str().unwrap_or_default();
            Some(json!({ "state": "live", "title": title.trim(), "startedAt": started_at }))
        }
        4 => Some(json!({ "state": "offline", "startedAt": started_at })),
        _ => None,
    }
}

/// Uses the system curl: no TLS code in this program, and it updates with the OS.
fn curl(args: &[&str]) -> Result<String, String> {
    let output = Command::new("curl")
        .args(["--silent", "--show-error", "--fail", "--max-time", "15"])
        .args(args)
        .output()
        .map_err(|e| format!("curl did not start: {e}"))?;
    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).into_owned())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).trim().to_owned())
    }
}

fn main() {
    let mut args = std::env::args().skip(1);
    let (Some(site), Some(header_file)) = (args.next(), args.next()) else {
        eprintln!("usage: tiktok-live <site endpoint> <authorization header file>");
        std::process::exit(2);
    };
    let auth = format!("@{header_file}");
    let mut sent: Option<(Value, Instant)> = None;
    loop {
        match curl(&["--user-agent", "Mozilla/5.0", ROOM_URL]).map(|body| parse_room(&body)) {
            Ok(Some(status)) => {
                let changed = sent.as_ref().is_none_or(|(last, _)| *last != status);
                let due = sent
                    .as_ref()
                    .is_none_or(|(_, at)| at.elapsed() >= RESEND_AFTER);
                if changed || due {
                    match curl(&["--header", &auth, "--json", &status.to_string(), &site]) {
                        Ok(_) => {
                            if changed {
                                eprintln!("sent {status}");
                            }
                            sent = Some((status, Instant::now()));
                        }
                        Err(e) => eprintln!("site: {e}"),
                    }
                }
            }
            Ok(None) => eprintln!("TikTok: answer not understood"),
            Err(e) => eprintln!("TikTok: {e}"),
        }
        sleep(CHECK_EVERY);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_live_and_offline() {
        assert_eq!(
            parse_room(
                r#"{"data":{"user":{"status":2},"liveRoom":{"title":" Truth of Islam ","startTime":5}}}"#
            ),
            Some(json!({ "state": "live", "title": "Truth of Islam", "startedAt": 5 }))
        );
        assert_eq!(
            parse_room(r#"{"data":{"user":{"status":4},"liveRoom":{"startTime":0}}}"#),
            Some(json!({ "state": "offline", "startedAt": null }))
        );
    }

    #[test]
    fn never_guesses() {
        for odd in [
            "",
            "<html>captcha</html>",
            "null",
            "{}",
            r#"{"data":null}"#,
            r#"{"data":{"user":{"status":"2"}}}"#,
            r#"{"data":{"user":{"status":3}}}"#,
        ] {
            assert_eq!(parse_room(odd), None, "{odd}");
        }
    }
}
