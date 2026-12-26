/**
 * Start from the hints panel and mount a single widget beside it in the alive HUD.
 * The widget inherits the HUD's visibility even when no hint is showing.
 * Leave the original hints alone if a custom HUD has removed the expected parent.
 */
function mountSkillCheck() {
    let hud = $.GetContextPanel();
    while (hud && hud.id !== "gameplay_hud_alive") {
        hud = hud.GetParent();
    }

    if (!hud) {
        $.Msg("[dbd-skillcheck] Could not find the alive HUD.");
        return;
    }
    if (hud.FindChild("DbdSkillCheckHost")) return;

    const host = $.CreatePanel("Panel", hud, "DbdSkillCheckHost");
    if (!host.BLoadLayout("file://{resources}/layout/skillcheck.xml", false, false)) {
        host.DeleteAsync(0);
        $.Msg("[dbd-skillcheck] Could not load skillcheck.xml.");
    }
}

$.Schedule(0, mountSkillCheck);
