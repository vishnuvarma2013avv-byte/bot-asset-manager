// Prints every slash command, grouped by category. Usage: npm run commands
process.env.NODE_ENV = 'test'; // silence the logger so the output stays clean
const { loadCommands } = require('../bot/commandHandler');
const client = require('../bot/client');

loadCommands();

const groups = new Map();
for (const cmd of client.commands.values()) {
  const json = cmd.data.toJSON();
  const cat = cmd.category || 'Misc';
  if (!groups.has(cat)) groups.set(cat, []);
  const subs = (json.options || []).filter((o) => o.type === 1).map((o) => o.name);
  const groupsSubs = (json.options || [])
    .filter((o) => o.type === 2)
    .flatMap((g) => (g.options || []).map((s) => `${g.name} ${s.name}`));
  groups.get(cat).push({ name: json.name, desc: json.description, subs: [...subs, ...groupsSubs], owner: !!cmd.ownerOnly });
}

let total = 0;
const cats = [...groups.keys()].sort();
console.log('\n✨ Nova slash commands\n');
for (const cat of cats) {
  const list = groups.get(cat).sort((a, b) => a.name.localeCompare(b.name));
  console.log(`── ${cat} (${list.length}) ${'─'.repeat(Math.max(3, 50 - cat.length))}`);
  for (const c of list) {
    total++;
    const tag = c.owner ? ' [owner]' : '';
    console.log(`  /${c.name.padEnd(16)} ${c.desc}${tag}`);
    if (c.subs.length) console.log(`  ${' '.repeat(16)} subcommands: ${c.subs.join(', ')}`);
  }
  console.log('');
}
console.log(`Total: ${total} commands in ${cats.length} categories.`);
process.exit(0);
