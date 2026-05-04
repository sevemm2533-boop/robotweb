// ⚠️ README: REPLACE THE CONFIG BELOW WITH YOUR PROJECT'S KEYS FROM FIREBASE CONSOLE
// (Steps 2 and 5 in firebase_guide.md)

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- BBS Logic ---

const postList = document.getElementById('post-list');
const postForm = document.getElementById('post-form');
const postTable = document.getElementById('post-table');
const postDetail = document.getElementById('post-detail');
const commentList = document.getElementById('comment-list');

// Load Posts
async function loadPosts() {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  postList.innerHTML = "";
  
  querySnapshot.forEach((docSnap) => {
    const post = docSnap.data();
    const row = document.createElement('tr');
    row.style.cursor = "pointer";
    row.innerHTML = `
      <td>${docSnap.id.substring(0, 5)}</td>
      <td>${post.title}</td>
      <td>${post.author}</td>
      <td>${post.createdAt ? new Date(post.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}</td>
    `;
    row.onclick = () => viewPost(docSnap.id);
    postList.appendChild(row);
  });
}

// View Post Detail
async function viewPost(id) {
  const docRef = doc(db, "posts", id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    const post = docSnap.data();
    postTable.style.display = 'none';
    postDetail.style.display = 'block';
    
    document.getElementById('detail-title').innerText = post.title;
    document.getElementById('detail-meta').innerText = `작성자: ${post.author} | 날짜: ${post.createdAt ? new Date(post.createdAt.seconds * 1000).toLocaleString() : 'Just now'}`;
    document.getElementById('detail-content').innerText = post.content;

    // Comments
    renderComments(post.comments || [], id);

    // Set up Edit/Delete buttons
    document.getElementById('edit-btn').onclick = () => editPost(id, post);
    document.getElementById('delete-btn').onclick = () => deletePost(id);
    window.currentPostId = id; // Store for comment addition
  }
}

function closeDetail() {
  postTable.style.display = 'table';
  postDetail.style.display = 'none';
  loadPosts();
}

// Add/Update Post
postForm.onsubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById('post-id').value;
  const title = document.getElementById('title-input').value;
  const author = document.getElementById('author-input').value;
  const content = document.getElementById('content-input').value;

  try {
    if (id) {
      // Update
      const docRef = doc(db, "posts", id);
      await updateDoc(docRef, { title, author, content });
    } else {
      // Create
      await addDoc(collection(db, "posts"), {
        title,
        author,
        content,
        createdAt: serverTimestamp(),
        comments: []
      });
    }
    document.getElementById('post-modal').style.display = 'none';
    loadPosts();
    closeDetail();
  } catch (err) {
    console.error("Error saving post: ", err);
    alert("파이어베이스 설정이 필요합니다. firebase_guide.md를 확인해주세요.");
  }
};

// Edit Post
function editPost(id, post) {
  document.getElementById('post-modal').style.display = 'flex';
  document.getElementById('modal-title').innerText = '글 수정하기';
  document.getElementById('post-id').value = id;
  document.getElementById('title-input').value = post.title;
  document.getElementById('author-input').value = post.author;
  document.getElementById('content-input').value = post.content;
}

// Delete Post
async function deletePost(id) {
  if (confirm("정말로 이 글을 삭제하시겠습니까?")) {
    await deleteDoc(doc(db, "posts", id));
    closeDetail();
  }
}

// --- Comments Logic ---

function renderComments(comments, postId) {
  commentList.innerHTML = "";
  comments.forEach((c, index) => {
    const div = document.createElement('div');
    div.style.padding = "0.5rem";
    div.style.borderBottom = "1px solid #eee";
    div.innerHTML = `
      <strong>익명:</strong> ${c} 
      <span style="color: red; cursor: pointer; font-size: 0.8rem; margin-left: 1rem;" onclick="deleteComment('${postId}', '${c}')">x</span>
    `;
    commentList.appendChild(div);
  });
}

window.addComment = async () => {
  const input = document.getElementById('comment-input');
  const text = input.value;
  if (!text) return;

  const docRef = doc(db, "posts", window.currentPostId);
  await updateDoc(docRef, {
    comments: arrayUnion(text)
  });
  input.value = "";
  viewPost(window.currentPostId);
};

window.deleteComment = async (postId, text) => {
  const docRef = doc(db, "posts", postId);
  await updateDoc(docRef, {
    comments: arrayRemove(text)
  });
  viewPost(postId);
};

// Initial Load
loadPosts();

// Expose globals for HTML
window.closeDetail = closeDetail;
window.deletePost = deletePost;
window.editPost = editPost;
