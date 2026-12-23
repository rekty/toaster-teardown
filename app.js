(() => {
    "use strict";

    const MODEL = "openai/gpt-5.4-nano";

    const PARTS = [
        {
            id: "shell",
            name: "Outer shell",
            layer: 0,
            where: "Outside",
            what: "The outer case. Many toasters use painted or brushed sheet steel; some use heat-resistant plastic.",
            does: "It holds every other part in place and keeps hands away from the hot wires and live electrical parts. Slots in its top and vents near the base let heat out.",
            why: "It is a safety cover as much as a pretty box. Many toasters keep the case cooler with an air gap between the shell and the heated core.",
        },
        {
            id: "slots",
            name: "Bread slots",
            layer: 0,
            where: "Top of the shell",
            what: "The openings in the top plate, sized for a slice of bread. A two-slice toaster has two; larger ones have four or more.",
            does: "They let bread in and let the toast rise out when it is done. They also keep fingers from reaching the heating elements.",
            why: "A slot is wider than the bread is thick, so the slice can move up and down without touching the hot wires.",
        },
        {
            id: "tray",
            name: "Crumb tray",
            layer: 3,
            where: "Bottom of the case",
            what: "A shallow metal tray that slides out from the base.",
            does: "It catches crumbs that fall through the slots. Unplug the toaster and let it cool before you empty it.",
            why: "Crumbs that collect near the heating elements can smoke or burn. Emptying the tray often is a simple way to keep a toaster safe.",
        },
        {
            id: "lever",
            name: "Lever and latch",
            layer: 0,
            where: "Knob on the side; arm and latch inside the case",
            what: "The push-down knob and its arm, plus a small latch hook that holds the carriage down.",
            does: "Pushing the lever down moves the carriage and cocks the spring. The latch catches and keeps it down. When the timer ends, the latch opens and the carriage springs up. On many toasters the same button also cancels a cycle by lifting the latch early.",
            why: "It turns one push into a stored spring load, so the toast pops up by itself at the right moment instead of burning.",
        },
        {
            id: "dial",
            name: "Darkness dial",
            layer: 0,
            where: "On the front or side of the case",
            what: "The control knob that sets how dark the toast gets.",
            does: "It sets how long the heating elements stay on. On many toasters it changes the tension on the bimetal timer, so the latch trips sooner or later.",
            why: "Toast colour depends mostly on time at a given heat, so one knob is enough to go from pale to dark.",
        },
        {
            id: "carriage",
            name: "Carriage",
            layer: 1,
            where: "Inside the shell",
            what: "A light wire and sheet-metal frame with one basket for each slot.",
            does: "It slides up and down inside the case. Pressing the lever moves it down; when the latch lets go, the spring pushes it back up and the toast pops out.",
            why: "It moves the bread while the heating elements stay fixed, so both faces of each slice sit at an even distance from the heat.",
        },
        {
            id: "guides",
            name: "Bread guides",
            layer: 1,
            where: "Inside the slots, fixed to the carriage",
            what: "Thin steel wires beside each slot.",
            does: "They hold each slice upright and centred between the heating elements on both sides.",
            why: "Even spacing means both faces toast at the same rate. The guides also stop bread from touching a live element and scorching.",
        },
        {
            id: "elements",
            name: "Heating elements",
            layer: 1,
            where: "Inside, on either side of each slot",
            what: "Flat boards of mica, a mineral that insulates electricity and resists heat, with coils of nichrome wire. Nichrome is an alloy of nickel and chromium.",
            does: "Electric current passes through the nichrome and heats it red hot. The glowing wire gives off infrared radiation that browns the surface of the bread.",
            why: "Nichrome has enough electrical resistance to get very hot and resists oxidation, so it lasts a long time at high temperature. Mica holds the wire steady without conducting electricity.",
        },
        {
            id: "spring",
            name: "Pop-up spring",
            layer: 2,
            where: "Under the carriage",
            what: "A strong compression spring.",
            does: "The lever compresses it when the bread goes down. When the latch opens, the stored energy lifts the carriage sharply.",
            why: "A quick lift pops the toast clear of the slots so it is easy to take out, and it lifts the bread away from the heat before it burns.",
        },
        {
            id: "strip",
            name: "Bimetal strip",
            layer: 2,
            where: "In the base, part of the timer",
            what: "Two strips of different metals bonded together. In many toasters it sits in the timer circuit and is warmed by a small heater of its own.",
            does: "When it warms, the two metals expand at different rates, so the strip bends. After a set time it bends far enough to trip the latch and release the carriage.",
            why: "It works like a mechanical clock. The darkness dial changes how far the strip must bend before it trips, so the bread stays in longer and gets darker. Some newer toasters use an electronic timer chip instead, but the job is the same: release the latch after the right time.",
        },
    ];

    const STAGE_STATUS = [
        "Closed. Everything sits inside the shell.",
        "Shell off. The carriage, bread guides and heating elements are in view.",
        "Carriage out. The pop-up spring and the bimetal strip are under it.",
        "Crumb tray out. You have opened the whole toaster.",
    ];

    const NEXT_LABEL = [
        "Take it apart",
        "Lift off the shell",
        "Take out the carriage",
        "Slide out the crumb tray",
    ];

    const CHIPS = [
        "Why doesn't the wire melt?",
        "How does it know when toast is ready?",
        "Why does the toast jump up?",
        "Does the crumb tray matter?",
    ];

    const widget = document.querySelector("polli-connect");
    const key = () => (widget && widget.apiKey ? widget.apiKey : null);

    const $ = (id) => document.getElementById(id);

    let stage = 0;
    let selectedId = null;
    const explored = new Set();

    const partById = (id) => PARTS.find((part) => part.id === id);

    function setStage(next, { announce = true } = {}) {
        stage = Math.max(0, Math.min(3, next));
        document.body.dataset.stage = String(stage);
        for (let index = 1; index <= 3; index += 1) {
            document.body.classList.toggle(`open-${index}`, stage >= index);
        }
        for (const button of document.querySelectorAll(".step")) {
            const active = Number(button.dataset.stage) === stage;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-current", active ? "step" : "false");
        }
        $("next").hidden = stage === 3;
        $("next").textContent = NEXT_LABEL[stage];
        $("reset").hidden = stage === 0;
        if (announce) $("stage-status").textContent = STAGE_STATUS[stage];
        syncExposed();
    }

    function syncExposed() {
        for (const node of document.querySelectorAll("#toaster .part")) {
            const part = partById(node.dataset.part);
            if (!part) continue;
            const exposed = stage >= part.layer;
            // The tray, dial and lever knob sit on the outside and stay reachable.
            const outside = ["tray", "dial", "lever"].includes(part.id);
            node.setAttribute("tabindex", exposed || outside ? "0" : "-1");
            node.setAttribute("aria-disabled", String(!exposed && !outside));
        }
    }

    function renderParts() {
        const holder = $("parts");
        holder.textContent = "";
        for (const part of PARTS) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "part-pill";
            button.dataset.part = part.id;
            if (part.id === selectedId) button.classList.add("is-active");
            if (explored.has(part.id)) button.classList.add("is-done");
            const mark = document.createElement("span");
            mark.className = "mark";
            mark.textContent = explored.has(part.id) ? "✓" : "·";
            mark.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.textContent = part.name;
            button.append(mark, label);
            button.setAttribute(
                "aria-label",
                `${part.name}${explored.has(part.id) ? ", explored" : ""}`,
            );
            button.addEventListener("click", () => openPart(part.id));
            holder.appendChild(button);
        }
    }

    function updateExplore() {
        const text = $("explore");
        const count = explored.size;
        text.textContent = `${count} of ${PARTS.length} parts explored`;
        text.classList.toggle("is-complete", count === PARTS.length);
        if (count === PARTS.length) {
            text.textContent = `Teardown complete — all ${PARTS.length} parts explored.`;
        }
    }

    function openPart(id) {
        const part = partById(id);
        if (!part) return;
        if (stage < part.layer) setStage(part.layer);
        selectedId = id;
        explored.add(id);

        $("part-where").textContent = part.where;
        $("part-name").textContent = part.name;
        $("part-what").textContent = part.what;
        $("part-does").textContent = part.does;
        $("part-does").hidden = false;
        $("part-why").textContent = part.why;
        $("part-why").hidden = false;

        for (const node of document.querySelectorAll("#toaster .part")) {
            node.classList.toggle("is-selected", node.dataset.part === id);
        }
        for (const button of document.querySelectorAll(".part-pill")) {
            button.classList.toggle("is-active", button.dataset.part === id);
        }
        renderParts();
        updateExplore();
        $("answer").hidden = true;
        $("guide-status").textContent = "";
    }

    function refreshGuideAuth() {
        const auth = $("guide-auth");
        auth.textContent = key()
            ? "Connected — your balance pays for the guide."
            : "Connect with Pollinations above to ask questions.";
        auth.classList.toggle("is-connected", Boolean(key()));
    }

    function buildSystemPrompt() {
        const notes = PARTS.map(
            (part) =>
                `- ${part.name} (${part.where}): ${part.what} ${part.does} ${part.why}`,
        ).join("\n");
        return (
            "You are the guide for Toaster Teardown, a browser app where people open a toaster piece by piece. " +
            "Answer ONLY from the curated TEARDOWN NOTES below. If the notes do not cover the question, say " +
            "that the teardown notes do not cover it and point to a part that might help. Never invent parts, " +
            "numbers, dates or specifications. Do not add part names that are not in the notes. " +
            "Keep the answer under 80 words, in plain text, with no markdown, and explain for a curious 12-year-old.\n\n" +
            "TEARDOWN NOTES:\n" +
            notes
        );
    }

    async function askGuide(question) {
        const clean = String(question || "").trim().slice(0, 240);
        if (!clean) return;
        if (!key()) {
            $("guide-status").textContent =
                "Connect with Pollinations first — the button is at the top right.";
            refreshGuideAuth();
            return;
        }
        $("ask").disabled = true;
        $("guide-status").textContent = "Guide is thinking…";
        $("answer").hidden = true;
        try {
            const response = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    authorization: `Bearer ${key()}`,
                },
                body: JSON.stringify({
                    model: MODEL,
                    temperature: 0.3,
                    max_tokens: 260,
                    messages: [
                        { role: "system", content: buildSystemPrompt() },
                        { role: "user", content: clean },
                    ],
                }),
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            const text = data?.choices?.[0]?.message?.content?.trim();
            if (!text) throw new Error("empty answer");
            $("answer").textContent = text;
            $("answer").hidden = false;
            $("guide-status").textContent = "Answered from the curated notes.";
        } catch (error) {
            $("guide-status").textContent = "The guide could not answer. Try again.";
        } finally {
            $("ask").disabled = false;
        }
    }

    function renderChips() {
        const holder = $("chips");
        for (const chip of CHIPS) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "chip";
            button.textContent = chip;
            button.addEventListener("click", () => {
                $("question").value = chip;
                askGuide(chip);
            });
            holder.appendChild(button);
        }
    }

    for (const button of document.querySelectorAll(".step")) {
        button.addEventListener("click", () => setStage(Number(button.dataset.stage)));
    }
    $("next").addEventListener("click", () => setStage(stage + 1));
    $("reset").addEventListener("click", () => {
        setStage(0);
        selectedId = null;
        $("part-where").textContent = "Start here";
        $("part-name").textContent = "Pick a part";
        $("part-what").textContent =
            "Tap a part on the toaster, or choose one from the parts list.";
        $("part-does").hidden = true;
        $("part-why").hidden = true;
        for (const node of document.querySelectorAll("#toaster .part")) {
            node.classList.remove("is-selected");
        }
        renderParts();
    });

    for (const node of document.querySelectorAll("#toaster .part")) {
        const id = node.dataset.part;
        node.addEventListener("click", () => openPart(id));
        node.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openPart(id);
            }
        });
    }

    $("ask-form").addEventListener("submit", (event) => {
        event.preventDefault();
        askGuide($("question").value);
    });

    setInterval(refreshGuideAuth, 1000);
    renderChips();
    renderParts();
    updateExplore();
    refreshGuideAuth();

    const params = new URLSearchParams(location.search);
    const startStage = Number(params.get("open"));
    setStage(
        Number.isInteger(startStage) && startStage >= 0 && startStage <= 3 ? startStage : 0,
        { announce: true },
    );
    const startPart = params.get("part");
    if (startPart && partById(startPart)) openPart(startPart);
})();
