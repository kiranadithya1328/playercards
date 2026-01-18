const PASS_URL="https://script.google.com/macros/s/AKfycbzbx8hCBrYwXt9duyP1otb3tBBgR2QT7npyEurydLb4Rz6d76CPZS18AHdK4OH7fxqz/exec";
// ==========================
// GOOGLE SHEETS LINKS
// ==========================

const SAVE_URL = "https://script.google.com/macros/s/AKfycbx3KByrOTDvsh2qaTPahsGL4Qf-HFRAyURB965tndrr2cRQuLoPUJfyQHEfURUv1mAK/exec";
const READ_URL = "https://opensheet.elk.sh/1kERZ5EETviHGgXtiCAWBjXU0oo0q6kUPmzfMGi65JdI/Sheet1";



let editId = null;


// ==========================
// NAVIGATION
// ==========================

function goAdmin(){
 window.location="admin.html";
}

function goHome(){
 window.location="index.html";
}


// ==========================
// LOAD PUBLIC PLAYERS (FROM SHEET)
// ==========================

function loadPlayers(){

 fetch(READ_URL)
 .then(res => res.json())
 .then(data => {

  let box = document.getElementById("playerList");
  if(!box) return;

  box.innerHTML="";

  data.forEach(p=>{

   box.innerHTML += `
<div class="card animate-card">

 <span class="status ${p.status}">
  ${p.status.toUpperCase()} PLAYER
 </span>

 <div class="photo" data-img="${p.photo}"></div>

 <h3>${p.name}</h3>
 <b>${p.role}</b>
 <p>${p.memberType}</p>
 <small>Joined ${p.joined}</small>

</div>
`;
  });

 });

}


// ==========================
// LOGIN (UNCHANGED)
// ==========================

function login() {

  let input = document.getElementById("adminPass").value;

  if(!input){
    alert("Enter Password");
    return;
  }

  fetch(PASS_URL)
  .then(res => res.json())
  .then(data => {

    if(input === data.password){

      document.getElementById("loginBox").style.display = "none";
      document.getElementById("adminArea").style.display = "block";

      alert("✅ Login Successful");

    } else {

      alert("❌ Wrong Password");

    }

  })
  .catch(err=>{
    alert("Server Error");
    console.log(err);
  });

}

// ==========================
// LOAD ADMIN LIST (FROM SHEET)
// ==========================

function loadAdmin(){

 fetch(READ_URL)
 .then(res => res.json())
 .then(data => {

  let box = document.getElementById("adminList");
  box.innerHTML = "";

  data.forEach(p => {

   box.innerHTML += `
   <div class="card animate">

    <h3>${p.name}</h3>

    <div class="admin-actions">

     <button onclick="fillEditForm(
      '${p.id}',
      '${p.name}',
      '${p.role}',
      '${p.memberType}',
      '${p.joined}',
      '${p.status}',
      '${p.photo}'
     )">✏ Edit</button>

     <button onclick="deletePlayer('${p.id}')">🗑 Delete</button>

    </div>

   </div>
   `;
  });

 });

}
function fillEditForm(id,name,role,memberType,joined,status,photo){

 editId = id;

 nameInput.value = name;
 roleInput.value = role;
 memberTypeInput.value = memberType;
 joinedInput.value = joined;
 photoInput.value = photo;

 document.querySelector(`input[value="${status}"]`).checked = true;

 window.scrollTo(0,0);
}

// ==========================
// SAVE PLAYER (TO SHEET)
// ==========================

function savePlayer(){

 let name = nameInput.value;
 let role = roleInput.value;
 let memberType = memberTypeInput.value;
 let joined = joinedInput.value;
 let status = document.querySelector('input[name="status"]:checked').value;
 let photo = photoInput.value; // IMAGE LINK

 if(!name || !role){
  alert("Fill Name & Role");
  return;
 }

 let data = {
  action:"add",
  name,
  role,
  memberType,
  joined,
  status,
  photo
 };

 fetch(SAVE_URL,{
  method:"POST",
  body:JSON.stringify(data)
 })
 .then(res=>res.text())
 .then(()=>{
  alert("Saved Successfully");
  location.reload();
 });

}


// ==========================
// DELETE PLAYER (FROM SHEET)
// ==========================

function deletePlayer(id){

 if(!confirm("Delete this player?")) return;

 fetch(SAVE_URL,{
  method:"POST",
  body:JSON.stringify({
   action:"delete",
   id:id
  })
 })
 .then(res=>res.text())
 .then(()=>{
  alert("Deleted");
  location.reload();
 });

}


// ==========================
// AUTO LOAD PLAYER PAGE
// ==========================

loadPlayers();
setTimeout(() => {
 document.querySelectorAll(".photo").forEach(div=>{
  let img = div.getAttribute("data-img");
  div.style.backgroundImage = `url("${img}")`;
 });
},300);


function updatePassword(){

 let oldPass = document.getElementById("oldPass").value;
 let newPass = document.getElementById("newPass").value;

 if(newPass.length < 4){
  alert("Password must be at least 4 characters");
  return;
 }

 // Check old password from Google Sheet
 fetch(PASS_URL)
 .then(res => res.json())
 .then(data => {

  if(oldPass !== data.password){
   alert("❌ Old Password Wrong");
   return;
  }

  // Update new password to Google Sheet
  fetch(PASS_URL,{
   method:"POST",
   body: JSON.stringify({
    action:"update",
    newPassword:newPass
   })
  })
  .then(res=>res.text())
  .then(()=>{

   alert("✅ Password Updated Successfully");

   document.getElementById("oldPass").value="";
   document.getElementById("newPass").value="";

  });

 });

}

document.addEventListener("DOMContentLoaded", () => {

 if(document.getElementById("adminList")){
  loadAdmin();
 }

});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js")
  .then(() => console.log("Service Worker Registered"))
  .catch(err => console.log("SW Error", err));
}