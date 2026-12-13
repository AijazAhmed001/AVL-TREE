import type { Event } from "./engine";

export type ProgramOptions = { height: boolean; depth: boolean; balance: boolean; traversals: boolean };
export type ProgramStep = { action: "insert" | "delete"; value: number; mode: "AVL" | "BST"; events: Event[] };

export function groupTreeOperations(events: Event[]): ProgramStep[] {
  const steps: ProgramStep[] = [];
  for (const event of events) {
    if (event.type === "insert-start" || event.type === "delete-start") {
      steps.push({ action: event.type === "insert-start" ? "insert" : "delete", value: event.value ?? 0, mode: event.detail === "BST" ? "BST" : "AVL", events: [] });
    } else if (steps.length) steps[steps.length - 1].events.push(event);
  }
  return steps;
}

export function generateCppProgram(steps: ProgramStep[], options: ProgramOptions): string {
  const traversalCode = options.traversals ? `
void inorder(Node* node) { if (node) { inorder(node->left); cout << node->key << ' '; inorder(node->right); } }
void preorder(Node* node) { if (node) { cout << node->key << ' '; preorder(node->left); preorder(node->right); } }
void postorder(Node* node) { if (node) { postorder(node->left); postorder(node->right); cout << node->key << ' '; } }
void levelorder(Node* root) { if (!root) return; queue<Node*> pending; pending.push(root); while (!pending.empty()) { Node* n = pending.front(); pending.pop(); cout << n->key << ' '; if (n->left) pending.push(n->left); if (n->right) pending.push(n->right); } }
` : "";
  const includes = `#include <algorithm>
#include <iostream>${options.traversals ? "\n#include <queue>" : ""}
using namespace std;`;
  const reports = [
    `  cout << (isRoot ? "root" : (side == 'L' ? "left child" : "right child")) << " node " << node->key;`,
    options.height ? `  cout << " | height=" << node->height;` : "",
    options.depth ? `  cout << " | depth=" << depth;` : "",
    options.balance ? `  cout << " | balance=" << balanceFactor(node);` : "",
    `  cout << " | left="; if (node->left) cout << node->left->key; else cout << "NULL";`,
    `  cout << " | right="; if (node->right) cout << node->right->key; else cout << "NULL"; cout << '\\n';`,
  ].filter(Boolean).join("\n");
  const depthParameter = options.depth ? ", int depth = 0" : "";
  const operationLines = steps.map((step, index) => {
    const path = step.events.filter((event) => event.type === "visited").map((event) => `${event.value}.${event.detail === "go left" ? "left" : "right"}`).join(" -> ") || "root";
    const call = step.action === "insert"
      ? `root = insertNode(root, ${step.value}, ${step.mode === "AVL"});`
      : `root = eraseNode(root, ${step.value}, ${step.mode === "AVL"});`;
    return `  // Step ${index + 1}: ${step.action} ${step.value} in ${step.mode} mode; path: ${path}\n  ${call}`;
  }).join("\n");
  const traversalOutput = options.traversals ? `
  cout << "Inorder: "; inorder(root); cout << '\\n';
  cout << "Preorder: "; preorder(root); cout << '\\n';
  cout << "Postorder: "; postorder(root); cout << '\\n';
  cout << "Level order: "; levelorder(root); cout << '\\n';` : "";

  return `${includes}

struct Node {
  long long key;
  int height;
  Node* left;
  Node* right;
  explicit Node(long long value) : key(value), height(1), left(nullptr), right(nullptr) {}
};

int nodeHeight(Node* node) { return node ? node->height : 0; }
int balanceFactor(Node* node) { return node ? nodeHeight(node->left) - nodeHeight(node->right) : 0; }
void updateHeight(Node* node) { node->height = 1 + max(nodeHeight(node->left), nodeHeight(node->right)); }

Node* rotateRight(Node* top) {
  Node* pivot = top->left;
  Node* middle = pivot->right;
  pivot->right = top;
  top->left = middle;
  updateHeight(top);
  updateHeight(pivot);
  return pivot;
}
Node* rotateLeft(Node* top) {
  Node* pivot = top->right;
  Node* middle = pivot->left;
  pivot->left = top;
  top->right = middle;
  updateHeight(top);
  updateHeight(pivot);
  return pivot;
}

Node* insertNode(Node* root, long long key, bool keepBalanced) {
  if (!root) return new Node(key);
  if (key < root->key) root->left = insertNode(root->left, key, keepBalanced);
  else if (key > root->key) root->right = insertNode(root->right, key, keepBalanced);
  else return root; // duplicate keys are ignored
  updateHeight(root);
  if (!keepBalanced) return root;
  const int bf = balanceFactor(root);
  if (bf > 1 && key < root->left->key) return rotateRight(root); // LL
  if (bf < -1 && key > root->right->key) return rotateLeft(root); // RR
  if (bf > 1 && key > root->left->key) { root->left = rotateLeft(root->left); return rotateRight(root); } // LR
  if (bf < -1 && key < root->right->key) { root->right = rotateRight(root->right); return rotateLeft(root); } // RL
  return root;
}

Node* minimumNode(Node* node) { while (node && node->left) node = node->left; return node; }
Node* eraseNode(Node* root, long long key, bool keepBalanced) {
  if (!root) return nullptr;
  if (key < root->key) root->left = eraseNode(root->left, key, keepBalanced);
  else if (key > root->key) root->right = eraseNode(root->right, key, keepBalanced);
  else {
    if (!root->left || !root->right) { Node* child = root->left ? root->left : root->right; delete root; return child; }
    Node* successor = minimumNode(root->right);
    root->key = successor->key;
    root->right = eraseNode(root->right, successor->key, keepBalanced);
  }
  if (!root) return nullptr;
  updateHeight(root);
  if (!keepBalanced) return root;
  const int bf = balanceFactor(root);
  if (bf > 1 && balanceFactor(root->left) >= 0) return rotateRight(root); // LL
  if (bf > 1) { root->left = rotateLeft(root->left); return rotateRight(root); } // LR
  if (bf < -1 && balanceFactor(root->right) <= 0) return rotateLeft(root); // RR
  if (bf < -1) { root->right = rotateRight(root->right); return rotateLeft(root); } // RL
  return root;
}

void printTree(Node* node, char side = 'R'${depthParameter}, bool isRoot = true) {
  if (!node) return;
${reports.split("\n").map((line) => `  ${line}`).join("\n")}
  printTree(node->left, 'L'${options.depth ? ", depth + 1" : ""}, false);
  printTree(node->right, 'R'${options.depth ? ", depth + 1" : ""}, false);
}
${traversalCode}
void destroyTree(Node* node) { if (node) { destroyTree(node->left); destroyTree(node->right); delete node; } }

int main() {
  Node* root = nullptr;
${operationLines || "  // Add insertNode(root, value, true) calls here."}
  cout << "Tree links${options.height ? ", height" : ""}${options.depth ? ", depth" : ""}${options.balance ? ", balance factor" : ""}:\\n";
  printTree(root);${traversalOutput}
  destroyTree(root);
  return 0;
}
`;
}
