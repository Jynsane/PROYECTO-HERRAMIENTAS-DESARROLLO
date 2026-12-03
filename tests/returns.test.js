const test = require('node:test');
const assert = require('node:assert/strict');
const { createReturnStore, RETURNS_KEY } = require('../devoluciones.js');

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value))
  };
}

test('guarda y recupera solicitudes de devolución', () => {
  const storage = memoryStorage();
  const store = createReturnStore(storage);
  const request = {
    objectId: 'FMX-100',
    reason: 'El producto llegó dañado.',
    user: 'Ana Pérez',
    phone: '987654321',
    createdAt: '2026-12-03T12:00:00.000Z'
  };

  store.add(request);

  assert.deepEqual(store.list(), [request]);
  assert.equal(JSON.parse(storage.getItem(RETURNS_KEY)).length, 1);
});

test('rechaza solicitudes incompletas', () => {
  assert.throws(() => createReturnStore(memoryStorage()).add({
    objectId: 'FMX-100',
    reason: 'Motivo',
    user: 'Ana'
  }), /todos los datos/);
});
