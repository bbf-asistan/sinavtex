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
  },
  "itu_ai_machine_learning": {
    "name": "İTÜ YZV 311E - Makine Öğrenmesi (Ara Sınav)",
    "description": "Makine Öğrenmesi Dersi Çoktan Seçmeli & Klasik Karışık Ara Sınav",
    "data": {
      "metadata": {
        "institution": "Istanbul Technical University",
        "department": "Department of AI & Data Engineering",
        "course_code": "YZV 311E",
        "course_name": "Machine Learning",
        "booklet_version": "A",
        "term": "2025-2026 Spring",
        "exam_type": "Midterm Exam",
        "duration": "90 mins.",
        "instructors": "Assoc. Prof. Dr. Hazım Kemal Ekenel",
        "date": "24.03.2026",
        "room": "EEB 2101",
        "instructions": [
          "No calculators or smart devices allowed.",
          "Mark your multiple choice answers clearly."
        ],
        "show_instructions": false,
        "show_logo": true,
        "show_booklet_version": true,
        "logo_path": "logo.jpg"
      },
      "questions": [
        {
          "id": "q1",
          "type": "mcq",
          "points": 25,
          "prompt": "Which of the following statements regarding the Bias-Variance Tradeoff in supervised learning is **TRUE**?",
          "choices": [
            {"text": "High bias models typically overfit the training dataset.", "is_correct": false},
            {"text": "Increasing the regularization parameter $\\lambda$ in Ridge Regression increases model variance.", "is_correct": false},
            {"text": "Increasing model complexity generally decreases training error (bias) but may increase test variance.", "is_correct": true},
            {"text": "Bagging primarily reduces bias while Boosting primarily reduces variance.", "is_correct": false}
          ],
          "choice_columns": 1,
          "solution": "Increasing model capacity/complexity allows fitting more intricate decision boundaries, reducing training bias, but increases susceptibility to variance/overfitting on unseen test data.",
          "page_break_after": false
        },
        {
          "id": "q2",
          "type": "box",
          "points": 35,
          "prompt": "Derive the closed-form Normal Equation for Ordinary Least Squares (OLS) Linear Regression with design matrix $X \\in \\mathbb{R}^{N \\times D}$ and target vector $y \\in \\mathbb{R}^N$. State the condition required for the closed-form solution to be unique.",
          "box_height_cm": 9.0,
          "solution": "Loss function: $J(w) = \\frac{1}{2} \\|Xw - y\\|^2 = \\frac{1}{2} (Xw - y)^T (Xw - y)$.\nGradient: $\\nabla_w J(w) = X^T(Xw - y) = X^T X w - X^T y$.\nSetting $\\nabla_w J(w) = 0 \\implies X^T X w = X^T y$.\nIf $X^T X$ is invertible (full column rank $D$), $w^* = (X^T X)^{-1} X^T y$.",
          "page_break_after": true
        },
        {
          "id": "q3",
          "type": "code",
          "points": 40,
          "prompt": "Complete the missing lines in the PyTorch implementation of a 2-layer Neural Network with ReLU activation and Cross-Entropy loss.",
          "code_language": "python",
          "code_snippet": "import torch\nimport torch.nn as nn\n\nclass TwoLayerMLP(nn.Module):\n    def __init__(self, in_features, hidden_dim, num_classes):\n        super().__init__()\n        # (a) Define layers here\n        self.fc1 = nn.Linear(in_features, hidden_dim)\n        self.relu = nn.ReLU()\n        self.fc2 = nn.Linear(hidden_dim, num_classes)\n\n    def forward(self, x):\n        # (b) Write forward pass here\n        pass",
          "box_height_cm": 7.0,
          "solution": "def forward(self, x):\n    out = self.fc1(x)\n    out = self.relu(out)\n    out = self.fc2(out)\n    return out",
          "page_break_after": false
        }
      ]
    }
  },
  "itu_calculus": {
    "name": "İTÜ MAT 103E - Matematik I (Final)",
    "description": "İstanbul Teknik Üniversitesi Calculus I Final Sınavı",
    "data": {
      "metadata": {
        "institution": "Istanbul Technical University",
        "department": "Department of Mathematics",
        "course_code": "MAT 103E",
        "course_name": "Calculus I",
        "booklet_version": "A",
        "term": "2025-2026 Fall",
        "exam_type": "Final Exam",
        "duration": "120 mins.",
        "instructors": "Mathematics Department Faculty",
        "date": "10.01.2026",
        "room": "All Halls",
        "instructions": [
          "Show all intermediate steps and working.",
          "Answers without justification will receive zero credit."
        ],
        "show_instructions": false,
        "show_logo": true,
        "show_booklet_version": true,
        "logo_path": "logo.jpg"
      },
      "questions": [
        {
          "id": "q1",
          "type": "box",
          "points": 25,
          "prompt": "Evaluate the limit using L'Hôpital's Rule or Taylor expansion: $$\\lim_{x \\to 0} \\frac{\\cos(3x) - e^{-x^2}}{\\ln(1 + x^2)}$$",
          "box_height_cm": 8.0,
          "solution": "Series expansions around $x=0$:\n$\\cos(3x) = 1 - \\frac{9x^2}{2} + O(x^4)$\n$e^{-x^2} = 1 - x^2 + O(x^4)$\nNumerator: $1 - \\frac{9}{2}x^2 - (1 - x^2) = -\\frac{7}{2}x^2 + O(x^4)$\nDenominator: $\\ln(1 + x^2) = x^2 - \\frac{x^4}{2} + O(x^6)$\nLimit: $\\lim_{x \\to 0} \\frac{-\\frac{7}{2}x^2}{x^2} = -\\frac{7}{2}$.",
          "page_break_after": false
        },
        {
          "id": "q2",
          "type": "box",
          "points": 25,
          "prompt": "Compute the definite integral: $$\\int_{0}^{1} x^3 \\sqrt{1 - x^2} \\, dx$$",
          "box_height_cm": 8.0,
          "solution": "Substitute $u = 1 - x^2 \\implies du = -2x\\,dx, x^2 = 1-u$. Bounds: $x=0 \\implies u=1, x=1 \\implies u=0$.\n$\\int_{1}^{0} (1-u) u^{1/2} \\left(-\\frac{du}{2}\\right) = \\frac{1}{2} \\int_{0}^{1} (u^{1/2} - u^{3/2}) du = \\frac{1}{2} \\left[\\frac{2}{3}u^{3/2} - \\frac{2}{5}u^{5/2}\\right]_0^1 = \\frac{1}{2}\\left(\\frac{2}{3} - \\frac{2}{5}\\right) = \\frac{2}{15}$.",
          "page_break_after": true
        },
        {
          "id": "q3",
          "type": "box",
          "points": 25,
          "prompt": "Find the volume of the solid generated by revolving the region bounded by $y = \\sqrt{x}$, $y = 0$, and $x = 4$ about the line $x = 4$ using the cylindrical shells method.",
          "box_height_cm": 9.0,
          "solution": "Volume $V = 2\\pi \\int_{0}^{4} (\\text{radius})(\\text{height}) dx = 2\\pi \\int_{0}^{4} (4 - x)\\sqrt{x}\\,dx = 2\\pi \\int_{0}^{4} (4x^{1/2} - x^{3/2}) dx = 2\\pi \\left[ \\frac{8}{3}x^{3/2} - \\frac{2}{5}x^{5/2} \\right]_0^4 = 2\\pi \\left( \\frac{64}{3} - \\frac{64}{5} \\right) = \\frac{256\\pi}{15}$.",
          "page_break_after": false
        },
        {
          "id": "q4",
          "type": "box",
          "points": 25,
          "prompt": "Determine whether the series converges absolutely, converges conditionally, or diverges: $$\\sum_{n=1}^{\\infty} (-1)^n \\frac{\\sqrt{n}}{n^2 + 1}$$",
          "box_height_cm": 8.5,
          "solution": "Test absolute convergence: $\\sum \\frac{\\sqrt{n}}{n^2+1}$. Compare with $b_n = \\frac{n^{1/2}}{n^2} = \\frac{1}{n^{3/2}}$. Since $p = 3/2 > 1$, $\\sum b_n$ converges by p-series test. Limit comparison test: $\\lim_{n\\to\\infty} \\frac{a_n}{b_n} = 1$. Thus, the series converges absolutely.",
          "page_break_after": false
        }
      ]
    }
  }
};

const QUESTION_BANK = [
  {
    category: "Veri Yapıları & Algoritmalar",
    items: [
      {
        title: "B-Tree vs Binary Search Tree",
        type: "box",
        points: 15,
        prompt: "Explain why B-Trees are preferred over standard binary search trees for disk-based storage and databases. Mention disk block I/O efficiency.",
        box_height_cm: 7.0,
        solution: "B-Trees have high branching factors ($m$-way), keeping height $O(\\log_m N)$ small. Each node matches a disk block size (e.g. 4KB), minimizing expensive disk seeks."
      },
      {
        title: "Dijkstra Algorithm Complexity",
        type: "mcq",
        points: 10,
        prompt: "What is the time complexity of Dijkstra's algorithm implemented with a binary min-heap for a graph with $V$ vertices and $E$ edges?",
        choices: [
          {"text": "$O(V^2)$", "is_correct": false},
          {"text": "$O((V + E) \\log V)$", "is_correct": true},
          {"text": "$O(E + V \\log V)$", "is_correct": false},
          {"text": "$O(V \\log E)$", "is_correct": false}
        ],
        choice_columns: 2,
        solution: "Extract-Min takes $O(V \\log V)$ and Decrease-Key across all edges takes $O(E \\log V)$, yielding $O((V+E)\\log V)$."
      },
      {
        title: "Graph Traversal BFS vs DFS",
        type: "tf",
        points: 10,
        prompt: "Mark the following graph algorithm statements as True (T) or False (F):",
        tf_statements: [
          {"statement": "BFS always finds the shortest path in unweighted graphs.", "is_correct": true},
          {"statement": "DFS on a directed graph can detect cycles using back-edges during recursion.", "is_correct": true},
          {"statement": "Dijkstra's algorithm functions correctly on graphs with negative edge weights.", "is_correct": false}
        ],
        solution: "BFS finds shortest paths in unweighted graphs (T). Back-edges identify cycles in DFS (T). Dijkstra requires non-negative edge weights (F)."
      }
    ]
  },
  {
    category: "Yapay Zeka & Derin Öğrenme",
    items: [
      {
        title: "Attention Mechanism & Transformer",
        type: "box",
        points: 20,
        prompt: "State the mathematical formula for Scaled Dot-Product Attention: $\\text{Attention}(Q, K, V)$. Explain why the scaling factor $\\frac{1}{\\sqrt{d_k}}$ is necessary.",
        box_height_cm: 8.0,
        solution: "Formula: $\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$.\nReason for scaling: For large values of $d_k$, the dot products grow large in magnitude, pushing the softmax function into regions with extremely small gradients (vanishing gradient problem). Dividing by $\\sqrt{d_k}$ stabilizes variance to 1."
      },
      {
        title: "CNN Convolution Output Shape",
        type: "box",
        points: 15,
        prompt: "Given an input image of dimensions $W \\times H = 64 \\times 64$, a convolutional layer with filter size $K = 5 \\times 5$, padding $P = 2$, and stride $S = 2$, compute the output spatial dimensions $(W_{out}, H_{out})$.",
        box_height_cm: 6.0,
        solution: "$W_{out} = \\lfloor\\frac{W - K + 2P}{S}\\rfloor + 1 = \\lfloor\\frac{64 - 5 + 4}{2}\\rfloor + 1 = \\lfloor\\frac{63}{2}\\rfloor + 1 = 31 + 1 = 32$.\nOutput dimensions: $32 \\times 32$."
      }
    ]
  },
  {
    category: "Matematik & Olasılık",
    items: [
      {
        title: "Bayes Theorem Application",
        type: "box",
        points: 15,
        prompt: "A disease affects $1\\%$ of a population. A test has a $95\\%$ true positive rate and a $2\\%$ false positive rate. Given that a patient tests positive, calculate the posterior probability that they actually have the disease: $P(\\text{Disease} \\mid +)$.",
        box_height_cm: 8.0,
        solution: "$P(D) = 0.01, P(+\\mid D) = 0.95, P(+\\mid D^c) = 0.02$.\n$P(+) = 0.95 \\times 0.01 + 0.02 \\times 0.99 = 0.0095 + 0.0198 = 0.0293$.\n$P(D\\mid +) = \\frac{0.0095}{0.0293} \\approx 32.42\\%$."
      }
    ]
  }
];
