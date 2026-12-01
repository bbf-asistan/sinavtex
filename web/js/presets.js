/**
 * ITU Exam Presets and Question Bank
 */

const EXAM_PRESETS = {
  "itu_data_structures": {
    "name": "İTÜ YZV 201E - Veri Yapıları (Final)",
    "description": "İstanbul Teknik Üniversitesi YZV 201E Final Sınavı Şablonu",
    "data": {
      "metadata": {
        "institution": "Istanbul Technical University",
        "department": "Department of AI & Data Engineering",
        "course_code": "YZV 201E",
        "course_name": "Data Structures",
        "booklet_version": "A",
        "term": "2025-2026 Fall",
        "exam_type": "Final Exam",
        "duration": "120 mins.",
        "instructors_label": "Professor(s):",
        "instructors": "Prof. Dr. Gülşen Eryiğit",
        "date": "15.01.2026",
        "room": "EEB 1101, 1102",
        "instructions": [
          "Do not open the exam booklet until instructed to do so.",
          "Calculators and electronic devices are strictly prohibited.",
          "Write all your answers clearly in the designated boxes. Work outside the boxes will not be graded.",
          "Total points: 100. Time allowed: 120 minutes."
        ],
        "show_instructions": false,
        "show_logo": true,
        "show_booklet_version": true,
        "show_instructors": true,
        "logo_path": "logo.jpg"
      },
      "questions": [
        {
          "id": "q1",
          "type": "box",
          "points": 10,
          "prompt": "Briefly explain the difference between MLMs and CLMs in terms of training objective and how they use context.",
          "box_height_cm": 8.0,
          "line_count": 6,
          "solution": "1. Training Objective: Masked Language Models (MLMs, e.g., BERT) are trained with a masked-token prediction objective (predicting missing tokens anywhere in the sequence). Causal Language Models (CLMs, e.g., GPT) are trained autoregressively to predict the next sequential token.\n2. Context Usage: MLMs attend bidirectionally (left and right context simultaneously). CLMs use unidirectional/causal attention where tokens only attend to preceding tokens.",
          "page_break_after": true
        },
        {
          "id": "q2",
          "type": "multipart",
          "points": 20,
          "prompt": "Consider self-balancing search trees (AVL and Red-Black trees).",
          "subparts": [
            {
              "label": "a",
              "points": 10,
              "prompt": "Given the sequence of keys $[15, 20, 24, 10, 13, 11]$, show the AVL tree step-by-step after inserting each element. Clearly identify any rotations (LL, RR, LR, RL) performed to restore the balance factor.",
              "box_height_cm": 6.0,
              "solution": "Insert 15, 20, 24: Unbalanced at 15. Perform Left-Rotation (RR) around 15 -> root 20 with left child 15 and right child 24.\nInsert 10, 13: Unbalanced at 15. Perform RL double rotation.\nInsert 11: Tree remains balanced."
            },
            {
              "label": "b",
              "points": 10,
              "prompt": "Prove that an AVL tree of height $h$ contains at least $F_{h+2} - 1$ nodes, where $F_k$ is the $k$-th Fibonacci number ($F_0=0, F_1=1, F_2=1, \\dots$). Deduce the asymptotic upper bound for $h$ in terms of $n$.",
              "box_height_cm": 6.5,
              "solution": "Let $N(h)$ be the minimum number of nodes in an AVL tree of height $h$. Then $N(h) = 1 + N(h-1) + N(h-2) = F_{h+2} - 1$. Since $F_k = \\Theta(\\phi^k)$ with golden ratio $\\phi \\approx 1.618$, we obtain $h \\le 1.44 \\log_2(n+1) = O(\\log n)$."
            }
          ],
          "page_break_after": true
        },
        {
          "id": "q3",
          "type": "box",
          "points": 30,
          "prompt": "Consider a min-priority queue used in Dijkstra's shortest-path algorithm for a directed graph $G = (V, E)$ with non-negative edge weights.\n\n(a) What is the total time complexity of Dijkstra's algorithm when implemented with an adjacency list and: (i) an unsorted array, (ii) a binary min-heap, and (iii) a Fibonacci heap? Justify each term ($V \\times \\text{Extract-Min} + E \\times \\text{Decrease-Key}$).\n\n(b) Describe how you would maintain indices in the min-heap to achieve $O(\\log V)$ time for the Decrease-Key operation.",
          "box_height_cm": 11.0,
          "solution": "(a) Array: Extract-Min $O(V)$, Decrease-Key $O(1) \\implies O(V^2 + E) = O(V^2)$.\nBinary Heap: Extract-Min $O(\\log V)$, Decrease-Key $O(\\log V) \\implies O((V+E)\\log V)$.\nFibonacci Heap: Extract-Min $O(\\log V)$ amortized, Decrease-Key $O(1) amortized \\implies O(E + V \\log V)$.\n(b) Maintain a position array `pos[u]` mapping vertex IDs to heap indices; update upon each swap.",
          "page_break_after": true
        },
        {
          "id": "q4",
          "type": "box",
          "points": 40,
          "prompt": "Consider Hash Tables and Collision Resolution strategies.\n\n(a) Explain the difference between Separate Chaining and Open Addressing (Linear Probing vs Quadratic Probing vs Double Hashing). What is primary clustering, and which open addressing method suffers from it most severely?\n\n(b) Suppose you have a hash table of size $M = 11$ with hash function $h_1(k) = k \\bmod 11$ and second hash function $h_2(k) = 1 + (k \\bmod 7)$. Show the step-by-step insertion of the keys: $[22, 33, 44, 15, 26, 37]$ using Double Hashing where probe sequence is $h(k, i) = (h_1(k) + i \\cdot h_2(k)) \\bmod 11$.",
          "box_height_cm": 12.0,
          "solution": "(a) Separate chaining uses linked lists per bucket. Open addressing stores elements directly in slots. Linear probing suffers from primary clustering.\n(b) Key 22 -> slot 0. Key 33 -> collision at 0, $h_2(33)=6 \\to$ slot 6. Key 44 -> collision at 0, $h_2(44)=3 \\to$ slot 3. Key 15 -> slot 4. Key 26 -> collision at 4, $h_2(26)=6 \\to$ slot 10. Key 37 -> collision at 4, $h_2(37)=3 \\to$ slot 7.",
          "page_break_after": false
        }
      ]
    }
  }
};


