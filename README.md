# MediCore — Hospital Management System
## Data Structures Project | Python + Web Based

---

## How to Run

1. Extract the ZIP file
2. Open the `hospital-mgmt` folder
3. **Double-click `index.html`** → Opens in browser directly
   OR
   Use VS Code Live Server for best experience

---

## Data Structures Used

| Module        | Data Structure      | Why                          |
|---------------|---------------------|------------------------------|
| Patients      | Doubly Linked List  | Add/delete from both ends    |
| Doctors       | Hash Table          | O(1) average lookup          |
| Appointments  | Binary Search Tree  | Auto-sorted by date          |
| OPD Queue     | Queue (FIFO)        | First come, first served     |
| Served History| Stack (LIFO)        | Undo last served patient     |

---

## Features

- Dashboard with live stats
- Add / Delete Patients (Doubly Linked List)
- Add / Delete Doctors (Hash Table)
- Book / Cancel Appointments (BST — sorted by date)
- OPD Queue management (enqueue / dequeue / undo)
- Live Search across patients and doctors
- DS Visualizer — see actual data inside each structure
- Smooth animations throughout
- Sample data pre-loaded on start

---

## File Structure

```
hospital-mgmt/
├── index.html   ← Main HTML (all pages/modals)
├── style.css    ← Light theme styling + animations
├── ds.js        ← Data Structure classes (DLL, Hash, BST, Queue, Stack)
├── app.js       ← Application logic
└── README.md    ← This file
```
