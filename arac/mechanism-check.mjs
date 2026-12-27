// Checks mechanism sets with every field at its limits: prints alone, sits without overlap, moves without collision, assembles.
// npm run setcheck -- [set ids] [--quick]
import * as T from '../test/set-tools.js';
import { SETS } from '../src/kitaplik/mechanisms-core.js';

const args = process.argv.slice(2);
const quick = args.includes('--quick');
const asked = args.filter(a => !a.startsWith('-'));

function check(id) {
  const problems = [];
  let info = '';
  for (const values of quick ? [{}] : T.variants(id)) {
    const name = JSON.stringify(values);
    const standard = !Object.keys(values).length;
    problems.push(...T.printProblems(id, values));
    problems.push(...T.seatProblems(id, values).map(text => `seat ${name} ${text}`));
    const motion = T.runMotion(T.seated(id, values), standard ? {} : { steps: 24 });
    problems.push(...motion.hits.map(text => `move ${name} ${text}`));
    if (standard) info = `${motion.moving} moving`;
  }
  const { left } = T.assemble(id);
  if (left.length) problems.push(`not assembled: ${left.join(', ')}`);
  return { problems, info };
}

let bad = 0;
for (const id of asked.length ? asked : Object.keys(SETS)) {
  let result;
  try {
    result = check(id);
  } catch (error) {
    result = { problems: [error.stack], info: '' };
  }
  if (result.problems.length) bad++;
  console.log(`${result.problems.length ? 'BAD' : 'ok '} ${id}: ${T.nodesOf(id).length} pieces, ${result.info}`);
  for (const text of result.problems.slice(0, 25)) console.log('    ', text);
}
process.exitCode = bad ? 1 : 0;
