// The admin SPA lives in a single HTML file, imported as text by wrangler.
import ADMIN_HTML from "../admin/index.html";

export function adminPage() {
  return ADMIN_HTML;
}
