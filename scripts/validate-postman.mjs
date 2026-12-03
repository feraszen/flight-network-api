import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const collection = JSON.parse(readFileSync('docs/postman/FlightNetwork.SavedRequests.postman_collection.json', 'utf8'))
assert.match(collection.info.schema, /v2\.1\.0/)
assert.equal(collection.variable.find(v => v.key === 'allowWrites').value, 'false')
const requests = collection.item.flatMap(folder => folder.item)
assert.equal(requests.length, 46)
for (const item of requests) {
  assert.ok(['GET', 'POST', 'PUT', 'DELETE'].includes(item.request.method))
  assert.ok(item.request.url.startsWith('{{baseUrl}}/'))
  if (['PUT', 'DELETE'].includes(item.request.method)) assert.match(item.request.url, /\{\{test\w+Id\}\}/)
  if (item.request.body) JSON.parse(item.request.body.raw.replace(/\{\{\w+\}\}/g, '1'))
  for (const e of item.event) new vm.Script(e.script.exec.join('\n'))
}
for (const item of collection.item[0].item) assert.equal(item.request.method, 'GET')
const guard = new vm.Script(collection.event[0].script.exec.join('\n'))
for (const [method, allowWrites, baseUrl, shouldSkip] of [
  ['POST', 'false', 'http://localhost:8080/api', true],
  ['PUT', 'false', 'http://localhost:8080/api', true],
  ['DELETE', 'false', 'http://localhost:8080/api', true],
  ['POST', 'true', 'https://example.com/api', true],
  ['POST', 'true', 'http://localhost:8080/api', false],
  ['GET', 'false', 'http://localhost:8080/api', false],
]) {
  let skipped = false
  const context = { pm: {
    request: { method },
    collectionVariables: { get: key => key === 'allowWrites' ? allowWrites : 'test-run', set() {} },
    variables: { get: () => baseUrl },
    execution: { skipRequest() { skipped = true; throw new Error('SKIPPED') } },
  } }
  try { guard.runInNewContext(context) } catch (error) { assert.equal(error.message, 'SKIPPED') }
  assert.equal(skipped, shouldSkip)
}
console.log('Validated 46 request definitions, JSON bodies, script syntax and write guards.')
