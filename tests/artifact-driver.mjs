import assert from 'node:assert/strict';

export function artifactDriver(page) {
  const workbench=page.locator('[data-workbench]');
  const grip=id=>workbench.locator('[data-grip="'+id+'"]');
  async function position(locator) {
    const bounds=await locator.boundingBox();
    return {x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2};
  }
  async function drag(id,{wrong,afterMove,midway,duringMove,pace=0}={}) {
    const handle=grip(id);
    await handle.scrollIntoViewIfNeeded();
    const origin=await position(handle);
    const bounds=await workbench.boundingBox();
    const target=wrong ? {x:bounds.x+wrong[0]*bounds.width/1000,y:bounds.y+wrong[1]*bounds.height/520} : await position(workbench.locator('[data-drop]'));
    const waypoint=workbench.locator('[data-waypoint]');
    await page.mouse.move(origin.x,origin.y);
    await page.mouse.down();
    await workbench.locator('[data-grip]').waitFor();
    if (midway) await midway();
    const travel = async (from,to)=>{
      if (!pace) return page.mouse.move(to.x,to.y,{steps:12});
      for (let frame=1;frame<=16;frame+=1) {
        await page.mouse.move(from.x+(to.x-from.x)*frame/16,from.y+(to.y-from.y)*frame/16);
        await page.waitForTimeout(pace);
      }
    };
    let start=origin;
    if (await waypoint.count() && !wrong) {
      start=await position(waypoint);
      await travel(origin,start);
    }
    if (duringMove) {
      const midpoint = {x:(start.x+target.x)/2,y:(start.y+target.y)/2};
      await travel(start,midpoint);
      await duringMove();
      start=midpoint;
    }
    await travel(start,target);
    if (afterMove) await afterMove();
    await page.mouse.up();
    if (wrong) {
      await page.waitForFunction(()=>!document.querySelector('[data-workbench]').dataset.grab);
      assert.equal(await workbench.getAttribute('data-step'),id);
      return;
    }
    await handle.waitFor({state:'detached'});
  }
  async function press(id,duration) {
    const handle=grip(id);
    await handle.scrollIntoViewIfNeeded();
    const center=await position(handle);
    await page.mouse.move(center.x,center.y);
    await page.mouse.down();
    if (duration) await page.waitForTimeout(duration);
    await page.mouse.up();
    await handle.waitFor({state:'detached'});
  }
  async function assist(id) {
    const handle=grip(id);
    await handle.press('Enter');
    await handle.waitFor({state:'detached'});
  }
  return {workbench,grip,drag,press,assist};
}
