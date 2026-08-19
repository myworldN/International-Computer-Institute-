<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Student Dashboard — International Computer Institute</title>
<link rel="stylesheet" href="css/main.css">
<link rel="stylesheet" href="css/dashboard.css">
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
<div class="dashboard-wrapper">

<nav class="top-nav">
  <div class="nav-brand">
    <div class="logo-placeholder" id="navLogo">ICI</div>
    <div class="nav-title">
      <h1>International Computer Institute</h1>
      <p>Bahadurganj, Ghazipur – 275201, Uttar Pradesh, India</p>
    </div>
  </div>
  <div class="nav-user">
    <span>👤 <b id="stuName"></b></span>
    <button class="logout-btn" onclick="Auth.logout()">Logout</button>
  </div>
</nav>

<div class="main-layout">
  <aside class="sidebar">
    <a href="#" class="active" data-view="dashboard"><span class="icon">🏠</span> Dashboard</a>
    <a href="#" data-view="exams"><span class="icon">📝</span> Available Exams</a>
    <a href="#" data-view="completed"><span class="icon">✅</span> Completed Exams</a>
    <a href="#" data-view="upcoming"><span class="icon">⏰</span> Upcoming Exams</a>
    <a href="#" data-view="results"><span class="icon">📊</span> My Results</a>
    <a href="#" data-view="performance"><span class="icon">📈</span> Performance</a>
    <a href="#" data-view="notifications"><span class="icon">🔔</span> Notifications</a>
    <a href="#" data-view="profile"><span class="icon">👤</span> Profile</a>
    <a href="#" data-view="changepwd"><span class="icon">🔒</span> Change Password</a>
  </aside>

  <main class="content-area" id="contentArea">
    <!-- Injected by student.js -->
  </main>
</div>

<footer class="institute-footer" id="footer"></footer>
</div>

<script src="js/institute.js"></script>
<script src="js/storage.js"></script>
<script src="js/auth.js"></script>
<script src="data/question-bank.js"></script>
<script src="js/utils.js"></script>
<script src="js/charts.js"></script>
<script src="js/student.js"></script>
</body>
</html>
