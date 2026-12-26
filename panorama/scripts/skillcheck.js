/**
 * Initialize the skill check once Panorama has created the HUD panels.
 * Draw the scoring zones and watch the jump action without taking keyboard focus.
 * All delays and durations are in seconds.
 */
function setupSkillCheck() {
    const firstDelay = 6;
    const minDelay = 25;
    const maxDelay = 55;
    const readyTime = 0.35;
    const sweepTime = 1.6;
    const feedbackTime = 0.8;

    const good = [0.66, 0.84];
    const perfect = [0.73, 0.77];

    const panel = $("#SkillCheck");
    const prompt = $("#SkillCheckPrompt");
    const needle = $("#SkillCheckNeedle");

    const jump = $("#SkillCheckJump");
    let wasPressed = false;
    let sweepStart = null;

    /**
     * Position a scoring zone using the same track boundaries used to judge hits.
     *
     * @param {Panel} zone - Panorama panel that displays the zone.
     * @param {[number, number]} bounds - Left and right edges as fractions of the track.
     */
    function placeZone(zone, [left, right]) {
        zone.style.x = left * 100 + "%";
        zone.style.width = (right - left) * 100 + "%";
    }

    /**
     * Calculate the needle position from Panorama's clock so drawing and scoring
     * stay in sync even when a frame runs late.
     *
     * @returns {number} A negative value during the countdown, 0 at the start
     *     of the sweep and 1 at the end.
     */
    function progress() {
        return ($.FrameTime() - sweepStart) / sweepTime;
    }

    /**
     * Close the check to further input and show the result. Once the feedback
     * disappears, schedule the next check after a random delay.
     *
     * @param {"Perfect" | "Good" | "Miss"} result - Feedback label and CSS class.
     */
    function finish(result) {
        sweepStart = null;

        prompt.text = result.toUpperCase();
        prompt.SetHasClass(result, true);
        $.Schedule(feedbackTime, () => {
            panel.RemoveClass("Active");
            prompt.RemoveClass(result);

            $.Schedule(minDelay + Math.random() * (maxDelay - minDelay), begin);
        });
    }

    /**
     * Sample Deadlock's jump binding once per HUD frame during a check.
     * Only a transition from released to pressed counts. Use the same position
     * for the needle and the score so the result matches the displayed frame.
     */
    function update() {
        if (sweepStart === null || !panel.IsValid()) return;
        const position = progress();
        if (position >= 1) return finish("Miss");

        needle.style.x = Math.max(0, position) * 100 + "%";
        const pressed = jump.BHasClass("IsPressed");
        if (pressed && !wasPressed) return score(position);
        wasPressed = pressed;
        $.Schedule(0, update);
    }

    /**
     * Remember any held jump key before starting the countdown.
     * Skip the check if the HUD was destroyed while waiting.
     */
    function begin() {
        if (!panel.IsValid()) return;
        wasPressed = jump.BHasClass("IsPressed");
        prompt.text = "JUMP";
        panel.AddClass("Active");
        sweepStart = $.FrameTime() + readyTime;
        update();
    }

    /**
     * Score the first jump press during a check. An early press is a miss.
     * The Perfect zone takes priority because it lies inside the Good zone.
     * Both zones include their edges.
     *
     * @param {number} position - Needle position as a fraction of the track.
     */
    function score(position) {
        if (position >= perfect[0] && position <= perfect[1]) return finish("Perfect");
        if (position >= good[0] && position <= good[1]) return finish("Good");
        finish("Miss");
    }

    placeZone($("#SkillCheckGoodZone"), good);
    placeZone($("#SkillCheckPerfectZone"), perfect);
    $.Schedule(firstDelay, begin);
}

$.Schedule(0, setupSkillCheck);
