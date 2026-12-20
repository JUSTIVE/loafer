import type { MouseEvent } from "react";

const pressedOnScrim = (e: MouseEvent<HTMLDialogElement>) => {
  if (e.target !== e.currentTarget) return false;
  const box = e.currentTarget.getBoundingClientRect();
  return (
    e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom
  );
};

// 본문에서 글자를 긁다가 바깥에서 손을 떼도 닫히지 않게, 누르기 시작한 곳을 본다.
export const closeOnScrim = (close: () => void) => ({
  onMouseDown: (e: MouseEvent<HTMLDialogElement>) => {
    if (e.button === 0 && pressedOnScrim(e)) {
      e.preventDefault();
      close();
    }
  },
});
