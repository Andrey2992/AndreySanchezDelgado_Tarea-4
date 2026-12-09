(() => {
    "use strict";
    const toggle = document.getElementById("motion-toggle");
    if (!window.gsap || !window.ScrollTrigger) { if (toggle) toggle.hidden = true; return; }
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let paused = false;
    try { paused = localStorage.getItem("paw.motionPaused") === "true"; } catch { /* Storage is optional. */ }
    let media;
    let entered = false;
    let flowMode = "async";
    let changeFlow = null;
    const buttons = document.querySelectorAll("[data-flow-mode]");
    const indicator = document.querySelector(".scene-mode-indicator");
    const explain = document.getElementById("flow-explanation");

    function updateToggle() {
        const stopped = paused || reduce.matches;
        toggle.disabled = reduce.matches;
        toggle.setAttribute("aria-pressed", String(stopped));
        const label = reduce.matches ? "Movimiento reducido por preferencia del sistema" : stopped ? "Activar movimiento" : "Pausar movimiento";
        toggle.setAttribute("aria-label", label);
        toggle.title = label;
        toggle.querySelector(".motion-toggle-label").textContent = label;
        toggle.querySelector(".motion-toggle-icon").textContent = stopped ? "▷" : "Ⅱ";
    }

    function showMode(duration = 0) {
        buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.flowMode === flowMode)));
        if (indicator) gsap.to(indicator, {xPercent:flowMode === "async" ? 100 : 0, x:0, duration, ease:"power3.out", overwrite:true});
        if (explain) explain.textContent = flowMode === "async" ? "Dos tareas avanzan en paralelo." : "Una tarea termina antes de iniciar la siguiente.";
    }

    function startMotion() {
        media?.revert();
        changeFlow = null;
        document.body.classList.toggle("gsap-ready", !paused && !reduce.matches);
        showMode();
        updateToggle();
        if (paused || reduce.matches) return;

        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
            const controller = new AbortController();
            const signal = controller.signal;
            const intro = entered ? null : gsap.timeline({defaults:{duration:.7,ease:"power3.out"}});
            intro?.from(".page-heading", {y:18,opacity:0,clearProps:"transform,opacity"}, 0);
            const hero = document.querySelector(".motion-hero");
            const loops = [];
            if (hero) {
                intro?.from(hero, {y:28,scale:.98,opacity:0,clearProps:"transform,opacity"}, .08)
                    .from(".title-line>span", {yPercent:110,duration:.85,stagger:.1,clearProps:"transform"}, .18)
                    .from(".hero-story>p,.hero-cta", {y:12,opacity:0,stagger:.07,duration:.55,clearProps:"transform,opacity"}, .35)
                    .from(".motion-scene", {y:25,scale:.96,opacity:0,duration:.85,clearProps:"transform,opacity"}, .28);

                const ambient = gsap.timeline({repeat:-1,yoyo:true,defaults:{ease:"sine.inOut"}})
                    .to(".glow-one", {x:-65,y:55,scale:1.2,duration:9},0)
                    .to(".glow-two", {x:80,y:-35,scale:1.12,duration:11},0)
                    .to(".float-top", {y:-10,rotation:1,duration:3.8},0)
                    .to(".float-bottom", {y:9,rotation:-1,duration:4.5},0);
                loops.push(ambient);
                let flow;
                const rebuildFlow = () => {
                    flow?.revert();
                    gsap.set(".flow-path", {opacity:.25,strokeDashoffset:0});
                    gsap.set(".task-node", {opacity:.65});
                    flow = gsap.timeline({repeat:-1,repeatDelay:.45,defaults:{ease:"power2.inOut"}});
                    if (flowMode === "async") {
                        flow.to(".node-a,.node-b", {opacity:1,duration:.2},0)
                            .to(".path-a,.path-b", {opacity:1,strokeDashoffset:-64,duration:1.6,ease:"none"},0);
                    } else {
                        flow.to(".node-a", {opacity:1,duration:.2},0)
                            .to(".path-a", {opacity:1,strokeDashoffset:-64,duration:1.25,ease:"none"},0)
                            .to(".node-b", {opacity:1,duration:.2},1.25)
                            .to(".path-b", {opacity:1,strokeDashoffset:-64,duration:1.25,ease:"none"},1.25);
                    }
                    flow.to(".bridge-core", {scale:1.06,duration:.3},">-.2")
                        .to(".bridge-core", {scale:1,duration:.35},">")
                        .to(".path-out", {opacity:1,strokeDashoffset:-48,duration:.75,ease:"none"},"<")
                        .to(".node-out", {opacity:1,duration:.2},">-.2");
                    if (document.hidden) flow.pause();
                };
                rebuildFlow();
                changeFlow = rebuildFlow;
                const setPlaying = playing => {
                    loops.forEach(loop => playing ? loop.resume() : loop.pause());
                    if (flow) playing ? flow.resume() : flow.pause();
                };
                ScrollTrigger.create({trigger:hero,start:"top bottom",end:"bottom top",onToggle:self=>setPlaying(self.isActive && !document.hidden)});
                document.addEventListener("visibilitychange",()=>setPlaying(!document.hidden && hero.getBoundingClientRect().bottom>0),{signal});

                if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
                    const scene = document.querySelector(".scene-stage");
                    const tiltX = gsap.quickTo(scene,"rotationX",{duration:.5,ease:"power3.out"});
                    const tiltY = gsap.quickTo(scene,"rotationY",{duration:.5,ease:"power3.out"});
                    scene.addEventListener("pointermove",event=>{
                        const rect=scene.getBoundingClientRect();
                        tiltX((.5-(event.clientY-rect.top)/rect.height)*7);
                        tiltY(((event.clientX-rect.left)/rect.width-.5)*7);
                    },{signal});
                    scene.addEventListener("pointerleave",()=>{tiltX(0);tiltY(0);},{signal});
                }
                controller.signal.addEventListener("abort",()=>flow?.revert());
            }

            entered = true;
            // Reveal containers once; keyboard focus reveals them immediately.
            gsap.utils.toArray(".module-grid,.home-bottom,.learning-strip:not(.home-learning),.lab-banner,.lab-grid").forEach(section=>{
                const reveal=gsap.from(section,{y:24,opacity:0,duration:.7,ease:"power3.out",clearProps:"transform,opacity",scrollTrigger:{trigger:section,start:"top 94%",once:true}});
                section.addEventListener("focusin",()=>reveal.progress(1),{signal});
            });
            if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
                document.querySelectorAll(".module-card").forEach(card=>{
                    const arrow=card.querySelector(".module-arrow");
                    const icon=card.querySelector(".module-icon");
                    card.addEventListener("pointerenter",()=>{
                        gsap.to(arrow,{x:3,y:-3,duration:.22,ease:"power3.out",overwrite:"auto"});
                        gsap.to(icon,{rotation:-7,scale:1.06,duration:.25,ease:"power3.out",overwrite:"auto"});
                    },{signal});
                    card.addEventListener("pointerleave",()=>gsap.to([arrow,icon],{x:0,y:0,rotation:0,scale:1,duration:.22,ease:"power3.out",overwrite:"auto"}),{signal});
                });
            }
            const bars=document.querySelectorAll(".flow-diagram i");
            if (bars.length) {
                const demo=gsap.to(bars,{opacity:.25,scaleX:.65,transformOrigin:"left center",stagger:.13,duration:.65,yoyo:true,repeat:-1,ease:"sine.inOut"});
                loops.push(demo);
                ScrollTrigger.create({trigger:".lab-banner",start:"top bottom",end:"bottom top",onToggle:self=>self.isActive?demo.resume():demo.pause()});
            }
            document.fonts?.ready.then(()=>ScrollTrigger.refresh());
            return () => { controller.abort();changeFlow=null; };
        });
    }

    buttons.forEach(button=>button.addEventListener("click",event=>{
        flowMode=button.dataset.flowMode;
        showMode(!paused && !reduce.matches && event.detail !== 0 ? .25 : 0);
        if (!paused && !reduce.matches && indicator) {
            // Pointer actions settle smoothly; keyboard actions update immediately.
            changeFlow?.();
        }
    }));
    toggle?.addEventListener("click",()=>{
        paused=!paused;
        try { localStorage.setItem("paw.motionPaused",String(paused)); } catch { /* Keep working without storage. */ }
        startMotion();
    });
    reduce.addEventListener("change",startMotion);
    window.addEventListener("pagehide",()=>media?.revert());
    window.addEventListener("pageshow",event=>{if(event.persisted) startMotion();});
    startMotion();
})();
