const firebaseConfig = {
  apiKey: "AIzaSyBUSkWwdh-3idUh7TvjHMAH49pgSB6RE4U",
  authDomain: "robot-web-807d2.firebaseapp.com",
  projectId: "robot-web-807d2",
  storageBucket: "robot-web-807d2.firebasestorage.app",
  messagingSenderId: "642455688287",
  appId: "1:642455688287:web:1deacda85006e37394b7ea",
  measurementId: "G-1DCWRCSB28"
};

// 파이어베이스 호환 버전 초기화
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const postList = document.getElementById('post-list');
const postForm = document.getElementById('post-form');
const postTable = document.getElementById('post-table');
const postDetail = document.getElementById('post-detail');

// 1. 글 목록 불러오기
function loadPosts() {
  db.collection("posts").orderBy("createdAt", "desc").get()
    .then((querySnapshot) => {
      if (!postList) return;
      postList.innerHTML = "";
      querySnapshot.forEach((docSnap) => {
        const post = docSnap.data();
        const row = document.createElement('tr');
        row.style.cursor = "pointer";
        row.innerHTML = `
          <td>${docSnap.id.substring(0, 5)}</td>
          <td style="font-weight:bold">${post.title}</td>
          <td>${post.author}</td>
          <td>${post.createdAt ? post.createdAt.toDate().toLocaleDateString() : '방금 전'}</td>
        `;
        row.onclick = () => viewPost(docSnap.id);
        postList.appendChild(row);
      });
    })
    .catch((error) => console.error("로딩 실패:", error));
}

// 2. 글 저장하기
if (postForm) {
  postForm.onsubmit = function (e) {
    e.preventDefault();
    const id = document.getElementById('post-id').value;
    const title = document.getElementById('title-input').value;
    const author = document.getElementById('author-input').value;
    const password = document.getElementById('password-input').value;
    const content = document.getElementById('content-input').value;

    const data = {
      title, author, content, password,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    if (id) {
      db.collection("posts").doc(id).update(data)
        .then(() => successSave())
        .catch((err) => alert("저장 실패!"));
    } else {
      db.collection("posts").add(data)
        .then(() => successSave())
        .catch((err) => alert("저장 실패!"));
    }
    return false;
  };
}

function successSave() {
  alert("✅ 성공: 글이 안전하게 저장되었습니다!");
  document.getElementById('post-modal').style.display = 'none';
  loadPosts();
  if (window.closeDetail) window.closeDetail();
}

// 3. 상세 보기
function viewPost(id) {
  db.collection("posts").doc(id).get().then((docSnap) => {
    if (docSnap.exists) {
      const post = docSnap.data();
      postTable.style.display = 'none';
      postDetail.style.display = 'block';
      document.getElementById('detail-title').innerText = post.title;
      document.getElementById('detail-meta').innerText = `작성자: ${post.author}`;
      document.getElementById('detail-content').innerText = post.content;

      // 수정/삭제 클릭 시 비밀번호 확인 모드 호출
      document.getElementById('edit-btn').onclick = () => checkPassword(post.password, () => editPost(id, post));
      document.getElementById('delete-btn').onclick = () => checkPassword(post.password, () => deletePost(id));
    }
  });
}

// --- 비밀번호 확인 로직 ---
function checkPassword(correctPassword, onSuccess) {
  const modal = document.getElementById('password-check-modal');
  const input = document.getElementById('check-password-input');
  const btn = document.getElementById('confirm-pwd-btn');

  modal.style.display = 'flex';
  input.focus();

  btn.onclick = () => {
    if (input.value === correctPassword) {
      modal.style.display = 'none';
      input.value = '';
      onSuccess();
    } else {
      alert("❌ 비밀번호가 틀렸습니다!");
      input.value = '';
      input.focus();
    }
  };
}

function editPost(id, post) {
  document.getElementById('post-modal').style.display = 'flex';
  document.getElementById('modal-title').innerText = '글 수정하기';
  document.getElementById('post-id').value = id;
  document.getElementById('title-input').value = post.title;
  document.getElementById('author-input').value = post.author;
  document.getElementById('password-input').value = post.password;
  document.getElementById('content-input').value = post.content;
}

window.closeDetail = function () {
  postTable.style.display = 'table';
  postDetail.style.display = 'none';
  loadPosts();
};

window.deletePost = function (id) {
  if (confirm("정말로 삭제하시겠습니까?")) {
    db.collection("posts").doc(id).delete().then(() => window.closeDetail());
  }
};

loadPosts();
