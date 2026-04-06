"use client";

import { useEffect, useMemo, useRef } from "react";
import * as PhaserModule from "phaser";

import { AgentName, AgentState, AgentZone } from "@/types/domain";

const Phaser = (PhaserModule as { default?: typeof PhaserModule }).default ?? PhaserModule;

interface OfficeSceneProps {
  agentStates: AgentState[];
}

const ZONE_POSITIONS: Record<AgentZone, { x: number; y: number }> = {
  desk_manager: { x: 170, y: 188 },
  desk_qualifier: { x: 320, y: 170 },
  desk_builder: { x: 480, y: 188 },
  desk_reviewer: { x: 620, y: 170 },
  desk_design_director: { x: 400, y: 220 },
  meeting_room: { x: 400, y: 300 },
  lounge: { x: 130, y: 310 }
};

const AGENT_LABELS: Record<AgentName, string> = {
  manager: "Manager",
  lead_qualifier: "Lead Qualifier",
  offer_builder: "Offer Builder",
  reviewer: "Reviewer",
  design_director: "Design Director"
};

const AGENT_COLORS: Record<AgentName, number> = {
  manager: 0x50c4ff,
  lead_qualifier: 0x50ff9e,
  offer_builder: 0xff9a4d,
  reviewer: 0xce9cff,
  design_director: 0xffd166
};

const STATUS_COLORS: Record<string, string> = {
  idle: "#9AA8CD",
  moving: "#37E7D7",
  meeting: "#66E0FF",
  working: "#7CE07A",
  reviewing: "#D7B5FF",
  completed: "#7BFFAE",
  failed: "#FF7B9A"
};

type SceneRegistry = {
  sprites: Partial<Record<AgentName, Phaser.GameObjects.Arc>>;
  labels: Partial<Record<AgentName, Phaser.GameObjects.Text>>;
  statuses: Partial<Record<AgentName, Phaser.GameObjects.Text>>;
  currentZone: Partial<Record<AgentName, AgentZone>>;
  scene?: Phaser.Scene;
};

export default function OfficeScene({ agentStates }: OfficeSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const registryRef = useRef<SceneRegistry>({
    sprites: {},
    labels: {},
    statuses: {},
    currentZone: {}
  });
  const latestStatesRef = useRef<AgentState[]>(agentStates);

  latestStatesRef.current = agentStates;

  const stateMap = useMemo(() => {
    const map = new Map<AgentName, AgentState>();
    for (const state of agentStates) {
      map.set(state.name, state);
    }
    return map;
  }, [agentStates]);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return;
    }

    class OfficeSceneImpl extends Phaser.Scene {
      constructor() {
        super("office");
      }

      create() {
        const scene = this;
        registryRef.current.scene = scene;

        scene.cameras.main.setBackgroundColor("#0A1020");
        scene.add.rectangle(400, 240, 760, 420, 0x0e1630).setStrokeStyle(2, 0x21345e, 1);

        scene.add.text(22, 18, "Aionex Digital Office", {
          fontFamily: "monospace",
          fontSize: "16px",
          color: "#8DB8FF"
        });

        const floor = scene.add.graphics();
        floor.fillStyle(0x111f3b, 0.95);
        floor.fillPoints(
          [
            new Phaser.Geom.Point(120, 80),
            new Phaser.Geom.Point(690, 80),
            new Phaser.Geom.Point(750, 210),
            new Phaser.Geom.Point(690, 350),
            new Phaser.Geom.Point(120, 350),
            new Phaser.Geom.Point(70, 210)
          ],
          true
        );
        floor.lineStyle(2, 0x2c4c85, 0.8);
        floor.strokePoints(
          [
            new Phaser.Geom.Point(120, 80),
            new Phaser.Geom.Point(690, 80),
            new Phaser.Geom.Point(750, 210),
            new Phaser.Geom.Point(690, 350),
            new Phaser.Geom.Point(120, 350),
            new Phaser.Geom.Point(70, 210)
          ],
          true
        );

        drawDesk(scene, 170, 180, "Manager Desk");
        drawDesk(scene, 320, 162, "Qualifier Desk");
        drawDesk(scene, 480, 180, "Builder Desk");
        drawDesk(scene, 620, 162, "Reviewer Desk");
        drawDesk(scene, 400, 212, "Design Director Desk");
        drawMeetingRoom(scene, 400, 300);
        drawLounge(scene, 130, 310);

        for (const [name, label] of Object.entries(AGENT_LABELS) as [AgentName, string][]) {
          const fallbackZone =
            name === "manager"
              ? "desk_manager"
              : name === "lead_qualifier"
                ? "desk_qualifier"
                : name === "offer_builder"
                  ? "desk_builder"
                  : name === "reviewer"
                    ? "desk_reviewer"
                    : "desk_design_director";
          const startZone = latestStatesRef.current.find((s) => s.name === name)?.current_zone;
          const zone = (startZone ?? fallbackZone) as AgentZone;
          const position = ZONE_POSITIONS[zone];

          const sprite = scene.add.circle(position.x, position.y, 10, AGENT_COLORS[name]);
          sprite.setStrokeStyle(2, 0xffffff, 0.9);

          const nameLabel = scene.add.text(position.x - 38, position.y + 14, label, {
            fontFamily: "monospace",
            fontSize: "10px",
            color: "#DBE6FF"
          });
          const statusLabel = scene.add.text(position.x - 24, position.y - 24, "idle", {
            fontFamily: "monospace",
            fontSize: "10px",
            color: STATUS_COLORS.idle
          });

          registryRef.current.sprites[name] = sprite;
          registryRef.current.labels[name] = nameLabel;
          registryRef.current.statuses[name] = statusLabel;
          registryRef.current.currentZone[name] = zone;
        }
      }
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 800,
      height: 420,
      transparent: true,
      antialias: false,
      scene: [OfficeSceneImpl]
    });

    gameRef.current = game;
    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      registryRef.current = { sprites: {}, labels: {}, statuses: {}, currentZone: {} };
    };
  }, []);

  useEffect(() => {
    const scene = registryRef.current.scene;
    if (!scene) return;

    for (const [name, agentState] of stateMap.entries()) {
      const sprite = registryRef.current.sprites[name];
      const label = registryRef.current.labels[name];
      const status = registryRef.current.statuses[name];
      if (!sprite || !label || !status) continue;

      const previousZone = registryRef.current.currentZone[name];
      const nextPos = ZONE_POSITIONS[agentState.current_zone as AgentZone] ?? ZONE_POSITIONS.desk_manager;

      status.setText(agentState.status);
      status.setColor(STATUS_COLORS[agentState.status] ?? "#D7DDF0");

      if (!previousZone || previousZone !== agentState.current_zone) {
        scene.tweens.add({
          targets: [sprite, label, status],
          x: nextPos.x,
          y: (target: Phaser.GameObjects.GameObject) => {
            if (target === sprite) return nextPos.y;
            if (target === label) return nextPos.y + 14;
            return nextPos.y - 24;
          },
          duration: 850,
          ease: "Quad.Out"
        });
        registryRef.current.currentZone[name] = agentState.current_zone;
      }
    }
  }, [stateMap]);

  return (
    <div
      className="h-[420px] w-[800px] overflow-hidden rounded-xl border border-aionex-border bg-[#0A1020]"
      ref={containerRef}
    />
  );
}

function drawDesk(scene: Phaser.Scene, x: number, y: number, label: string) {
  const desk = scene.add.rectangle(x, y, 90, 40, 0x1f315f);
  desk.setStrokeStyle(2, 0x4f77c9);
  scene.add.text(x - 38, y - 6, label, {
    fontFamily: "monospace",
    fontSize: "10px",
    color: "#A7C7FF"
  });
}

function drawMeetingRoom(scene: Phaser.Scene, x: number, y: number) {
  const area = scene.add.rectangle(x, y, 190, 95, 0x14294d, 0.7);
  area.setStrokeStyle(2, 0x50c4ff);
  scene.add.text(x - 56, y - 42, "Meeting Room", {
    fontFamily: "monospace",
    fontSize: "12px",
    color: "#8AD5FF"
  });
}

function drawLounge(scene: Phaser.Scene, x: number, y: number) {
  const area = scene.add.rectangle(x, y, 120, 70, 0x1f2b47, 0.65);
  area.setStrokeStyle(2, 0x7c88b5);
  scene.add.text(x - 28, y - 30, "Lounge", {
    fontFamily: "monospace",
    fontSize: "11px",
    color: "#B0BCDD"
  });
}
