"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { useBuilderStore } from "../hooks/use-builder-store";
import { Slot } from "./slot";
import type { SlotId } from "../lib/types";

// Natural pixel width of the stage content (desk + side padding).
// Used to compute the scale factor on narrow viewports.
const STAGE_NATURAL_WIDTH = 640;

function useScaleFit() {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(
    undefined,
  );

  useEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) return;

    const update = () => {
      const s = Math.min(1, container.offsetWidth / STAGE_NATURAL_WIDTH);
      // offsetHeight gives the layout (pre-transform) height
      setScale(s);
      setScaledHeight(inner.offsetHeight * s);
    };

    const obs = new ResizeObserver(update);
    obs.observe(container);
    obs.observe(inner);
    update();
    return () => obs.disconnect();
  }, []);

  return { containerRef, innerRef, scale, scaledHeight };
}

/**
 * Workspace canvas — front-elevated view of a real desk.
 *
 * Visual layers (top → bottom):
 *   1. Lamp (absolute top-right)
 *   2. Monitor row  — secondary left · webcam+primary · secondary right
 *   3. Desk top surface (wood) — hub left · keyboard center · mouse right
 *   4. Desk front face — clickable slot to choose desk model
 *   5. Desk legs
 *   6. Chair
 */

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.72, y: 14 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 380, damping: 22 },
  },
};

export function WorkspaceStage() {
  const { slots, activeSlotId, setActiveSlot } = useBuilderStore();
  const { containerRef, innerRef, scale, scaledHeight } = useScaleFit();

  const click = (id: SlotId) => setActiveSlot(activeSlotId === id ? null : id);

  const deskProduct = slots["desk"];
  const deskActive = activeSlotId === "desk";

  return (
    // Outer: measures width + constrains height to scaled visual size.
    <div
      ref={containerRef}
      className="w-full overflow-hidden"
      style={{ height: scaledHeight }}
    >
      {/* Inner: renders at natural width, then scales down on narrow viewports. */}
      <div
        ref={innerRef}
        style={{
          width: "100%",
          transformOrigin: "top center",
          transform: `scale(${scale})`,
          // Shift left so scaled content stays centred when narrower than container
          marginLeft:
            scale < 1 ? `calc(50% - ${STAGE_NATURAL_WIDTH / 2}px)` : undefined,
        }}
      >
        <div className="relative flex min-h-[600px] flex-col items-center justify-end pb-10 pt-6 overflow-hidden">
          {/* ── Room environment ── */}

          {/* Wall — warm sand tone, upper 68% */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "#EDE4D6" }}
          />

          {/* Floor — cooler, slightly darker, bottom 32% */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0"
            style={{
              height: "32%",
              background: "#D6CBBA",
            }}
          />

          {/* Baseboard — wall/floor junction */}
          <div
            className="pointer-events-none absolute inset-x-0"
            style={{
              bottom: "32%",
              height: 1,
              background: "rgba(0,0,0,0.10)",
            }}
          />

          {/* Subtle window suggestion on back wall — gives the eye an anchor */}
          <div
            className="pointer-events-none absolute"
            style={{
              top: 28,
              left: "50%",
              transform: "translateX(-50%)",
              width: 140,
              height: 90,
              border: "1.5px solid rgba(255,255,255,0.30)",
              borderRadius: 4,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 100%)",
            }}
          />

          {/* Desk shadow on floor */}
          <div
            className="pointer-events-none absolute"
            style={{
              bottom: "32%",
              left: "50%",
              transform: "translateX(-50%)",
              width: 480,
              height: 28,
              background:
                "radial-gradient(ellipse, rgba(0,0,0,0.13) 0%, transparent 72%)",
            }}
          />

          {/* ── Plant: top-left corner ── */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="absolute left-10 top-8 z-10"
          >
            <Slot
              slotId="plant"
              product={slots["plant"]}
              isActive={activeSlotId === "plant"}
              isRequired={false}
              emptyLabel="Plant"
              onClick={() => click("plant")}
              className="h-[62px] w-[62px]"
            />
          </motion.div>

          {/* ── Lamp: top-right corner ── */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="absolute right-10 top-8 z-10"
          >
            <Slot
              slotId="lamp"
              product={slots["lamp"]}
              isActive={activeSlotId === "lamp"}
              isRequired={false}
              emptyLabel="Lamp"
              onClick={() => click("lamp")}
              className="h-[62px] w-[62px]"
            />
          </motion.div>

          {/* ── All desk items: stagger container ── */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-center"
          >
            {/* ── Monitor row ──
            items-end → monitors share a common bottom baseline.
            Primary column (webcam stacked above monitor-1) is taller,
            webcam naturally sits above the secondary monitors — exactly
            how it looks in a real dual/triple-monitor setup. */}
            <div className="flex items-end gap-3">
              {/* Left secondary monitor */}
              <motion.div variants={itemVariants}>
                <Slot
                  slotId="monitor-2"
                  product={slots["monitor-2"]}
                  isActive={activeSlotId === "monitor-2"}
                  isRequired={false}
                  emptyLabel="+ Add"
                  onClick={() => click("monitor-2")}
                  className="h-[112px] w-[116px]"
                />
              </motion.div>

              {/* Primary monitor + webcam mounted on top */}
              <div className="flex flex-col items-center">
                <motion.div variants={itemVariants}>
                  <Slot
                    slotId="webcam"
                    product={slots["webcam"]}
                    isActive={activeSlotId === "webcam"}
                    isRequired={false}
                    emptyLabel="Webcam"
                    onClick={() => click("webcam")}
                    className="mb-2 h-[50px] w-[80px]"
                    compact
                  />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <Slot
                    slotId="monitor-1"
                    product={slots["monitor-1"]}
                    isActive={activeSlotId === "monitor-1"}
                    isRequired={true}
                    emptyLabel="Monitor"
                    onClick={() => click("monitor-1")}
                    className="h-[120px] w-[124px]"
                    id="slot-monitor-1"
                  />
                </motion.div>
              </div>

              {/* Right secondary monitor */}
              <motion.div variants={itemVariants}>
                <Slot
                  slotId="monitor-3"
                  product={slots["monitor-3"]}
                  isActive={activeSlotId === "monitor-3"}
                  isRequired={false}
                  emptyLabel="+ Add"
                  onClick={() => click("monitor-3")}
                  className="h-[112px] w-[116px]"
                />
              </motion.div>
            </div>

            {/* ── Desk: integrated wood surface + items ── */}
            <motion.div variants={itemVariants} className="mt-5 w-[540px]">
              {/* Desk top surface */}
              <div
                className="relative overflow-visible rounded-t-xl"
                style={{
                  background:
                    "linear-gradient(180deg, #AD7C43 0%, #C49056 18%, #CF9F60 55%, #BA8A4C 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
                }}
              >
                {/* Back-edge shadow */}
                <div className="absolute inset-x-0 top-0 h-2 rounded-t-xl bg-black/[0.16]" />

                {/* Subtle wood grain */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-t-xl"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(88deg, transparent, transparent 52px, rgba(0,0,0,0.025) 52px, rgba(0,0,0,0.025) 53px)",
                  }}
                />

                {/* Items on desk surface, bottom-aligned */}
                <div className="relative h-[80px] px-5 pb-3">
                  {/* USB Hub */}
                  <div className="absolute bottom-3 left-5">
                    <Slot
                      slotId="hub"
                      product={slots["hub"]}
                      isActive={activeSlotId === "hub"}
                      isRequired={false}
                      emptyLabel="Hub"
                      onClick={() => click("hub")}
                      className="h-[38px] w-[54px]"
                      compact
                    />
                  </div>

                  {/* Keyboard */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                    <Slot
                      slotId="keyboard"
                      product={slots["keyboard"]}
                      isActive={activeSlotId === "keyboard"}
                      isRequired={false}
                      emptyLabel="Keyboard"
                      onClick={() => click("keyboard")}
                      className="h-[48px] w-[152px]"
                      compact
                    />
                  </div>

                  {/* Mouse */}
                  <div
                    className="absolute bottom-3"
                    style={{ left: "calc(50% + 88px)" }}
                  >
                    <Slot
                      slotId="mouse"
                      product={slots["mouse"]}
                      isActive={activeSlotId === "mouse"}
                      isRequired={false}
                      emptyLabel="Mouse"
                      onClick={() => click("mouse")}
                      className="h-[54px] w-[40px]"
                      compact
                    />
                  </div>
                </div>
              </div>

              {/* Desk front face — clickable strip for desk model */}
              <motion.button
                id="slot-desk"
                onClick={() => click("desk")}
                whileHover={{ filter: "brightness(1.07)" }}
                whileTap={{ scale: 0.998 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className={clsx(
                  "relative flex w-full items-center justify-center gap-2 rounded-b-xl border-x border-b py-3",
                  deskProduct
                    ? "border-[#6E5130] bg-[#8C6940]"
                    : "border-accent/30 bg-[#8C6940]/80",
                  deskActive &&
                    "outline outline-2 outline-accent outline-offset-1",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-1",
                )}
                aria-label={
                  deskProduct
                    ? `Desk: ${deskProduct.name}. Click to change.`
                    : "Choose a desk model."
                }
              >
                {!deskProduct && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                )}
                <span
                  className={clsx(
                    "text-[11px] font-medium tracking-wide",
                    deskProduct ? "text-amber-100/90" : "text-accent",
                  )}
                >
                  {deskProduct ? deskProduct.name : "+ Choose a desk"}
                </span>
              </motion.button>

              {/* Desk legs */}
              <div className="relative mx-auto flex justify-between px-[15%]">
                <div
                  className="w-2 rounded-b-sm"
                  style={{ height: 48, background: "#6B5030" }}
                />
                <div
                  className="w-2 rounded-b-sm"
                  style={{ height: 48, background: "#6B5030" }}
                />
              </div>
            </motion.div>

            {/* ── Chair ── */}
            <motion.div variants={itemVariants}>
              <Slot
                slotId="chair"
                product={slots["chair"]}
                isActive={activeSlotId === "chair"}
                isRequired={true}
                emptyLabel="Chair"
                onClick={() => click("chair")}
                className="mt-2 h-[150px] w-[120px]"
                id="slot-chair"
              />
            </motion.div>
          </motion.div>

          {/* ── Lifestyle Zones ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.4,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="relative z-10 w-full px-5 pb-6 pt-4"
          >
            {/* Divider */}
            <div className="mb-4 flex items-center gap-3">
              <div
                className="h-px flex-1"
                style={{ background: "rgba(0,0,0,0.10)" }}
              />
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: "rgba(0,0,0,0.65)" }}
              >
                Also available at your villa
              </span>
              <div
                className="h-px flex-1"
                style={{ background: "rgba(0,0,0,0.10)" }}
              />
            </div>

            <div className="grid grid-cols-4 gap-3">
              {/* Coffee Station */}
              <div
                className={clsx(
                  "rounded-xl p-3 transition-shadow",
                  slots["coffee-machine"]
                    ? "border border-neutral-200/80 bg-white/60 shadow-sm"
                    : "border border-dashed border-neutral-400/40 bg-white/20",
                )}
              >
                <p
                  className="mb-2.5 text-[9px] font-semibold uppercase tracking-widest"
                  style={{ color: "rgba(0,0,0,0.65)" }}
                >
                  Coffee Station
                </p>
                <Slot
                  slotId="coffee-machine"
                  product={slots["coffee-machine"]}
                  isActive={activeSlotId === "coffee-machine"}
                  isRequired={false}
                  emptyLabel="+ Add"
                  onClick={() => click("coffee-machine")}
                  className="h-[72px] w-full"
                />
              </div>

              {/* Outdoor Gear */}
              <div
                className={clsx(
                  "rounded-xl p-3 transition-shadow",
                  slots["surfboard"] && slots["motorcycle"]
                    ? "border border-neutral-200/80 bg-white/60 shadow-sm"
                    : "border border-dashed border-neutral-400/40 bg-white/20",
                )}
              >
                <p
                  className="mb-2.5 text-[9px] font-semibold uppercase tracking-widest"
                  style={{ color: "rgba(0,0,0,0.65)" }}
                >
                  Outdoor Gear
                </p>
                <div className="flex gap-2">
                  <Slot
                    slotId="surfboard"
                    product={slots["surfboard"]}
                    isActive={activeSlotId === "surfboard"}
                    isRequired={false}
                    emptyLabel="Board"
                    onClick={() => click("surfboard")}
                    className="h-[72px] flex-1"
                    compact
                  />
                  <Slot
                    slotId="motorcycle"
                    product={slots["motorcycle"]}
                    isActive={activeSlotId === "motorcycle"}
                    isRequired={false}
                    emptyLabel="Ride"
                    onClick={() => click("motorcycle")}
                    className="h-[72px] flex-1"
                    compact
                  />
                </div>
              </div>

              {/* Relax Zone */}
              <div
                className={clsx(
                  "rounded-xl p-3 transition-shadow",
                  slots["bean-bag"]
                    ? "border border-neutral-200/80 bg-white/60 shadow-sm"
                    : "border border-dashed border-neutral-400/40 bg-white/20",
                )}
              >
                <p
                  className="mb-2.5 text-[9px] font-semibold uppercase tracking-widest"
                  style={{ color: "rgba(0,0,0,0.65)" }}
                >
                  Relax Zone
                </p>
                <Slot
                  slotId="bean-bag"
                  product={slots["bean-bag"]}
                  isActive={activeSlotId === "bean-bag"}
                  isRequired={false}
                  emptyLabel="+ Add"
                  onClick={() => click("bean-bag")}
                  className="h-[72px] w-full"
                />
              </div>

              {/* Garage Space */}
              <div
                className={clsx(
                  "rounded-xl p-3 transition-shadow",
                  slots["tool-shelf"]
                    ? "border border-neutral-200/80 bg-white/60 shadow-sm"
                    : "border border-dashed border-neutral-400/40 bg-white/20",
                )}
              >
                <p
                  className="mb-2.5 text-[9px] font-semibold uppercase tracking-widest"
                  style={{ color: "rgba(0,0,0,0.65)" }}
                >
                  Garage Space
                </p>
                <Slot
                  slotId="tool-shelf"
                  product={slots["tool-shelf"]}
                  isActive={activeSlotId === "tool-shelf"}
                  isRequired={false}
                  emptyLabel="+ Add"
                  onClick={() => click("tool-shelf")}
                  className="h-[72px] w-full"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
