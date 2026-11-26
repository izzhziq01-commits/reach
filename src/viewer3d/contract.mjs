// Checks that a procedural model follows the viewer contract.
const views = ['hero', 'front', 'side', 'top'];
const same = (a, b) => a.position.every((v, i) => v === b.position[i]) && a.rotation.every((v, i) => v === b.rotation[i]);

export function validateModel(model, componentCount) {
  const problems = [];
  const ids = new Set();
  for (const part of model.parts) {
    if (ids.has(part.id)) problems.push(`duplicate part ${part.id}`);
    ids.add(part.id);
    if (!(part.delay >= 0 && part.delay <= .9)) problems.push(`delay out of range on ${part.id}`);
    if (!part.object) problems.push(`no object on ${part.id}`);
  }
  for (let component = 0; component < componentCount; component++) {
    if (!model.parts.some(part => part.component === component)) problems.push(`component ${component} has no part`);
    const pins = model.pins.filter(pin => pin.component === component);
    if (pins.length !== 1) problems.push(`component ${component} has ${pins.length} pins`);
  }
  for (const pin of model.pins) if (!ids.has(pin.part)) problems.push(`pin refers to missing part ${pin.part}`);
  for (const view of views) if (!model.cameras?.[view]) problems.push(`missing camera ${view}`);
  const moving = model.parts.filter(part => !same(part.assembled, part.separated)).length;
  if (moving < model.parts.length / 2) problems.push('fewer than half the parts separate');
  if (!(model.radius > 0)) problems.push('radius missing');
  return problems;
}
