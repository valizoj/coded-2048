      break;
    }
    state.path.add(`${state.player.x},${state.player.y}`);
    state.player = next;
    render();
    setStatus("実行中", `${directionLabel(direction)}に1マス移動`);
    await pause();
  }
}

function nextPosition(direction) {
  const next = { ...state.player };
  if (direction === "up") next.y -= 1;
  if (direction === "down") next.y += 1;
  if (direction === "left") next.x -= 1;
  if (direction === "right") next.x += 1;
  next.x = clamp(next.x, 0, SIZE - 1);
  next.y = clamp(next.y, 0, SIZE - 1);
  return next;
}

function checkCondition(condition) {
  if (condition === "canMoveUp") return state.player.y > 0;
  if (condition === "canMoveDown") return state.player.y < SIZE - 1;
  if (condition === "canMoveLeft") return state.player.x > 0;
  if (condition === "canMoveRight") return state.player.x < SIZE - 1;
  if (condition === "isCenter") return state.player.x === CENTER && state.player.y === CENTER;
  if (condition === "xEven") return (state.player.x + 1) % 2 === 0;
  if (condition === "yEven") return (state.player.y + 1) % 2 === 0;
  return false;
}

function conditionLabel(condition) {
  const labels = {
    canMoveUp: "上に進める",
    canMoveDown: "下に進める",
    canMoveLeft: "左に進める",
    canMoveRight: "右に進める",
    isCenter: "中央にいる",
    xEven: "Xが偶数",
    yEven: "Yが偶数",
  };
  return labels[condition] ?? condition;
}

function directionLabel(direction) {
  const labels = {
    up: "上",
    down: "下",
    left: "左",
    right: "右",
  };
  return labels[direction] ?? direction;
}

function render() {
  document.querySelectorAll(".cell").forEach((cell) => {
    const key = `${cell.dataset.x},${cell.dataset.y}`;
    cell.classList.toggle("player", Number(cell.dataset.x) === state.player.x && Number(cell.dataset.y) === state.player.y);
    cell.classList.toggle("path", state.path.has(key));
  });
  readoutX.textContent = state.player.x + 1;
  readoutY.textContent = state.player.y + 1;
}

function resetPlayer() {
  state.player = { x: CENTER, y: CENTER };
  state.path.clear();
  state.stepQueue = [];
  render();
  setStatus("待機中", "中央に戻しました");
}

function loadSample() {
  if (state.running) return;
  clearWorkspace();

  const repeat = createBlock("repeat", { times: 4 });
  const repeatInput = repeat.querySelector('input[name="times"]');
  repeatInput.value = 4;
  const repeatBody = repeat.querySelector(".block-body");

  const moveRight = createBlock("move");
  moveRight.querySelector('select[name="direction"]').value = "right";
  moveRight.querySelector('input[name="steps"]').value = 2;

  const ifBlock = createBlock("if");
  ifBlock.querySelector('select[name="condition"]').value = "canMoveDown";
  const ifBody = ifBlock.querySelector(".block-body");
  const moveDown = createBlock("move");
  moveDown.querySelector('select[name="direction"]').value = "down";
  moveDown.querySelector('input[name="steps"]').value = 1;
  ifBody.append(moveDown);

  const moveLeft = createBlock("move");
  moveLeft.querySelector('select[name="direction"]').value = "left";
  moveLeft.querySelector('input[name="steps"]').value = 1;

  repeatBody.append(moveRight, ifBlock, moveLeft);
  workspace.append(repeat);

  const waitBlock = createBlock("wait", { ms: 220 });
  waitBlock.querySelector('input[name="ms"]').value = 220;
  workspace.append(waitBlock);

  updateEmptyHint();
  updateStepCache();
  setStatus("待機中", "サンプルを配置しました");
}

function clearWorkspace() {
  if (state.running) return;
  getDirectBlocks(workspace).forEach((block) => block.remove());
  updateEmptyHint();
  updateStepCache();
  setStatus("待機中", "ワークスペースを空にしました");
}

function updateStepCache() {
  state.stepQueue = [];
}

function setControls(isRunning) {
  runBtn.disabled = isRunning;
  stepBtn.disabled = isRunning;
  sampleBtn.disabled = isRunning;
  clearBtn.disabled = isRunning;
}

function setStatus(status, action) {
  runState.textContent = status;
  lastAction.textContent = action;
}

function markRunning(element) {
  clearRunningBlock();
  element?.classList.add("is-running");
}

function clearRunningBlock() {
  document.querySelectorAll(".is-running").forEach((block) => block.classList.remove("is-running"));
}

function pause() {
  return wait(Number(speedRange.value));
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function clamp(value, min, max) {
  const number = Number.isFinite(value) ? value : min;
  return Math.min(max, Math.max(min, number));
}
