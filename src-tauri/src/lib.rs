use serde::{Deserialize, Serialize};
use tauri::{Manager, PhysicalPosition, PhysicalSize};

#[derive(Debug, Serialize, Deserialize)]
struct Comic {
    month: String,
    num: u32,
    link: String,
    year: String,
    news: String,
    safe_title: String,
    transcript: String,
    alt: String,
    img: String,
    title: String,
    day: String,
}

#[tauri::command]
async fn fetch_comic(num: Option<u32>) -> Result<Comic, String> {
    let url = match num {
        Some(n) => format!("https://xkcd.com/{}/info.0.json", n),
        None => "https://xkcd.com/info.0.json".to_string(),
    };

    reqwest::get(url)
        .await
        .map_err(|e| e.to_string())?
        .json::<Comic>()
        .await
        .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
    .plugin(tauri_plugin_autostart::Builder::new().build())
    .invoke_handler(tauri::generate_handler![fetch_comic])
        .setup(|app| {
            // Snap the widget to the right side of the active monitor and stretch it full-height.
            // This keeps the design consistent across different desktop resolutions.
            if let Some(window) = app.get_webview_window("main") {
                let monitor = window
                    .current_monitor()
                    .ok()
                    .flatten()
                    .or_else(|| window.primary_monitor().ok().flatten());

                if let Some(monitor) = monitor {
                    let work_area = monitor.work_area();

                    if let Ok(current_size) = window.outer_size() {
                        // Use work area so the widget doesn't sit under the taskbar.
                        // When the taskbar is auto-hidden, work_area should match full monitor size.
                        let target_width = current_size.width.min(work_area.size.width);
                        let target_height = work_area.size.height;

                        let _ = window.set_size(PhysicalSize::new(target_width, target_height));

                        let x =
                            work_area.position.x + work_area.size.width as i32 - target_width as i32;
                        let y = work_area.position.y;
                        let _ = window.set_position(PhysicalPosition::new(x, y));
                    }
                }
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}