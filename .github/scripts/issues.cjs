// One open issue per problem: opened when it starts, closed when it is over.
// Titles must stay the same from run to run (no dates or ages), because an
// issue is recognised by its title.

const LABEL = 'automated';

async function openIssues({ github, context }) {
  const all = await github.paginate(github.rest.issues.listForRepo, {
    ...context.repo, state: 'open', labels: LABEL, per_page: 100,
  });
  return all.filter((i) => !i.pull_request);
}

/** Open an issue, or do nothing if it is already open (`again` adds a comment instead). */
async function raise(ctx, { title, body, labels = [], again }) {
  const { github, context } = ctx;
  const open = (await openIssues(ctx)).find((i) => i.title === title);
  if (!open) {
    await github.rest.issues.create({ ...context.repo, title, body, labels: [...new Set([...labels, LABEL])] });
    console.log(`Opened: ${title}`);
  } else if (again) {
    await github.rest.issues.createComment({ ...context.repo, issue_number: open.number, body: again });
    console.log(`Still open, commented: ${title}`);
  } else {
    console.log(`Still open: ${title}`);
  }
}

/** Close every open issue with this title. */
async function clear(ctx, title, note) {
  const { github, context } = ctx;
  for (const issue of (await openIssues(ctx)).filter((i) => i.title === title)) {
    await github.rest.issues.createComment({ ...context.repo, issue_number: issue.number, body: note });
    await github.rest.issues.update({ ...context.repo, issue_number: issue.number, state: 'closed', state_reason: 'completed' });
    console.log(`Closed: ${title}`);
  }
}

/** Last step of every data pipeline. */
async function pipelineResult(ctx, { name, ok }) {
  const { context } = ctx;
  const title = `${name} pipeline is failing`;
  const run = `${context.serverUrl}/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`;
  if (ok) {
    await clear(ctx, title, `The pipeline ran successfully: ${run}`);
    return;
  }
  await raise(ctx, {
    title,
    body: `The ${name} data pipeline failed.\n\n**Trigger:** ${context.eventName}\n**Run:** ${run}\n\n` +
      'The site keeps serving the last good data. This issue closes itself after the next successful run.',
    labels: ['pipeline'],
    again: `Failed again: ${run}`,
  });
}

module.exports = { raise, clear, pipelineResult };
