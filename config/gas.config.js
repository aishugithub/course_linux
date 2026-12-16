// ============================================================
//  GAS CONFIG — the address of this site's Google Sheet backend.
//  Set it as the repository variable FOOTHOLD_GAS_URL (see config/site.js);
//  never paste it into a file.
// ============================================================
import SITE from "./site.js";

// Local testing: `VITE_GAS_URL=http://localhost:8787 npx vite` points the app
// at a stand-in backend instead.
// The local demo (no backend set, config/site.js) has no address: nothing is sent.
export default import.meta.env.VITE_GAS_URL || (SITE.demo ? "" : SITE.gasUrl);
