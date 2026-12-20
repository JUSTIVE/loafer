import type { MouseEvent } from "react";
import { expect, it, vi } from "vitest";
import { closeOnScrim } from "./scrim";

const dialog = {
  getBoundingClientRect: () => ({ left: 100, right: 500, top: 50, bottom: 400 }),
} as HTMLDialogElement;

const press = (target: unknown, clientX: number, clientY: number, button = 0) => {
  const close = vi.fn();
  closeOnScrim(close).onMouseDown({
    target,
    currentTarget: dialog,
    clientX,
    clientY,
    button,
    preventDefault: () => {},
  } as unknown as MouseEvent<HTMLDialogElement>);
  return close.mock.calls.length;
};

it("바깥 어두운 곳을 누르면 닫힌다", () => {
  expect(press(dialog, 20, 200)).toBe(1);
  expect(press(dialog, 300, 600)).toBe(1);
});

it("창 여백, 본문, 오른쪽 단추로는 닫히지 않는다", () => {
  expect(press(dialog, 110, 60)).toBe(0);
  expect(press({}, 300, 200)).toBe(0);
  expect(press(dialog, 20, 200, 2)).toBe(0);
});
