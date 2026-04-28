// ============================================================
//  ds.js — Data Structure Implementations
//  Used in: MediCore Hospital Management System
// ============================================================

// ── 1. NODE for Doubly Linked List ──────────────────────────
class DLLNode {
  constructor(data) {
    this.data = data;
    this.prev = null;
    this.next = null;
  }
}

// ── 2. DOUBLY LINKED LIST (Patients) ────────────────────────
class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }
  append(data) {
    const node = new DLLNode(data);
    if (!this.head) { this.head = this.tail = node; }
    else { node.prev = this.tail; this.tail.next = node; this.tail = node; }
    this.size++;
  }
  deleteById(id) {
    let cur = this.head;
    while (cur) {
      if (cur.data.id === id) {
        if (cur.prev) cur.prev.next = cur.next; else this.head = cur.next;
        if (cur.next) cur.next.prev = cur.prev; else this.tail = cur.prev;
        this.size--;
        return true;
      }
      cur = cur.next;
    }
    return false;
  }
  updateById(id, newData) {
    let cur = this.head;
    while (cur) {
      if (cur.data.id === id) { cur.data = { ...cur.data, ...newData }; return true; }
      cur = cur.next;
    }
    return false;
  }
  toArray() {
    const arr = [];
    let cur = this.head;
    while (cur) { arr.push(cur.data); cur = cur.next; }
    return arr;
  }
  search(query) {
    const q = query.toLowerCase();
    const results = [];
    let cur = this.head;
    while (cur) {
      const d = cur.data;
      if (d.name.toLowerCase().includes(q) || String(d.id).includes(q) || d.disease.toLowerCase().includes(q))
        results.push({ type: 'Patient', ...d });
      cur = cur.next;
    }
    return results;
  }
}

// ── 3. HASH TABLE (Doctors) ──────────────────────────────────
class HashTable {
  constructor(size = 10) {
    this.size = size;
    this.table = new Array(size).fill(null).map(() => []);
  }
  _hash(key) {
    let hash = 0;
    for (let i = 0; i < String(key).length; i++)
      hash = (hash + String(key).charCodeAt(i)) % this.size;
    return hash;
  }
  set(key, value) {
    const idx = this._hash(key);
    const bucket = this.table[idx];
    const existing = bucket.find(([k]) => k === key);
    if (existing) existing[1] = value;
    else bucket.push([key, value]);
  }
  get(key) {
    const idx = this._hash(key);
    const bucket = this.table[idx];
    const pair = bucket.find(([k]) => k === key);
    return pair ? pair[1] : null;
  }
  delete(key) {
    const idx = this._hash(key);
    this.table[idx] = this.table[idx].filter(([k]) => k !== key);
  }
  getAll() {
    const all = [];
    for (const bucket of this.table)
      for (const [, val] of bucket) all.push(val);
    return all;
  }
  search(query) {
    const q = query.toLowerCase();
    return this.getAll().filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q)
    ).map(d => ({ type: 'Doctor', ...d }));
  }
}

// ── 4. BST NODE for Appointments ────────────────────────────
class BSTNode {
  constructor(data) {
    this.data = data; // key = date string
    this.left = null;
    this.right = null;
  }
}

// ── 5. BINARY SEARCH TREE (Appointments by date) ─────────────
class BST {
  constructor() { this.root = null; }

  insert(data) {
    const node = new BSTNode(data);
    if (!this.root) { this.root = node; return; }
    let cur = this.root;
    while (true) {
      if (data.date <= cur.data.date) {
        if (!cur.left) { cur.left = node; break; }
        cur = cur.left;
      } else {
        if (!cur.right) { cur.right = node; break; }
        cur = cur.right;
      }
    }
  }

  // In-order traversal = sorted by date
  inOrder(node = this.root, result = []) {
    if (!node) return result;
    this.inOrder(node.left, result);
    result.push(node.data);
    this.inOrder(node.right, result);
    return result;
  }

  deleteById(id) {
    this.root = this._delete(this.root, id);
  }
  _delete(node, id) {
    if (!node) return null;
    if (node.data.id === id) {
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      let minNode = node.right;
      while (minNode.left) minNode = minNode.left;
      node.data = minNode.data;
      node.right = this._delete(node.right, minNode.data.id);
    } else {
      node.left  = this._delete(node.left, id);
      node.right = this._delete(node.right, id);
    }
    return node;
  }

  toArray() { return this.inOrder(); }
  getRoot() { return this.root; }
}

// ── 6. QUEUE (OPD Queue — FIFO) ──────────────────────────────
class Queue {
  constructor() { this.items = []; }
  enqueue(item) { this.items.push(item); }
  dequeue() { return this.items.length ? this.items.shift() : null; }
  peek() { return this.items[0] || null; }
  get size() { return this.items.length; }
  isEmpty() { return this.items.length === 0; }
  toArray() { return [...this.items]; }
}

// ── 7. STACK (Served patients history — LIFO) ─────────────────
class Stack {
  constructor() { this.items = []; }
  push(item) { this.items.push(item); }
  pop() { return this.items.length ? this.items.pop() : null; }
  peek() { return this.items[this.items.length - 1] || null; }
  get size() { return this.items.length; }
  isEmpty() { return this.items.length === 0; }
  toArray() { return [...this.items].reverse(); } // top first
}
