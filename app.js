import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Configura estos dos valores con los datos de tu proyecto Supabase.
// Usa la clave publicable (publishable/anon), NUNCA service_role ni una clave secreta.
const SUPABASE_URL = "PEGA_AQUI_TU_PROJECT_URL";
const SUPABASE_KEY = "PEGA_AQUI_TU_PUBLISHABLE_O_ANON_KEY";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PEGA_AQUI") && !SUPABASE_KEY.includes("PEGA_AQUI");

const $ = (s) => document.querySelector(s);
const messagesEl = $("#messages");
const form = $("#message-form");
const input = $("#message-input");
const sendButton = $("#send-button");
const nameDialog = $("#name-dialog");
const rooms = [...document.querySelectorAll(".room")];
let currentRoom = "General";
let username = localStorage.getItem("fpba1-name") || "";
let supabase = null;
let channel = null;

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function showEmpty() {
  messagesEl.innerHTML = '<div class="empty-state"><div>💬</div><strong>¡Empieza la conversación!</strong><p>Escribe el primer mensaje de esta sala.</p></div>';
}
function renderMessage(msg) {
  if (messagesEl.querySelector(".empty-state")) messagesEl.innerHTML = "";
  if (msg.id && messagesEl.querySelector('[data-id="' + CSS.escape(String(msg.id)) + '"]')) return;
  const item = document.createElement("article");
  item.className = "message";
  if (msg.id) item.dataset.id = msg.id;
  const initial = escapeText((msg.username || "?").trim().charAt(0).toUpperCase());
  const time = new Date(msg.created_at || Date.now()).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
  item.innerHTML = '<div class="message-avatar">' + initial + '</div><div class="message-body"><div class="message-meta"><strong>' + escapeText(msg.username || "Invitado") + '</strong><time>' + time + '</time></div><div class="message-text">' + escapeText(msg.content || "") + '</div></div>';
  messagesEl.append(item);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
async function loadRoom() {
  if (channel) { await supabase.removeChannel(channel); channel = null; }
  showEmpty();
  $("#room-title").textContent = "# " + currentRoom;
  $("#room-description").textContent = "Mensajes de la sala " + currentRoom;
  if (!configured) {
    $("#connection-label").textContent = "Falta configurar Supabase";
    return;
  }
  $("#connection-label").textContent = "Conectando…";
  const {data,error} = await supabase.from("messages").select("id,room,username,content,created_at").eq("room",currentRoom).order("created_at",{ascending:true}).limit(100);
  if (error) { $("#connection-label").textContent = "Error de conexión"; console.error(error); return; }
  messagesEl.innerHTML = "";
  if (!data.length) showEmpty(); else data.forEach(renderMessage);
  channel = supabase.channel("room-" + currentRoom).on("postgres_changes",{event:"INSERT",schema:"public",table:"messages",filter:"room=eq." + currentRoom},payload => renderMessage(payload.new)).subscribe(status => {
    $("#connection-label").textContent = status === "SUBSCRIBED" ? "Conectado" : "Reconectando…";
  });
}
rooms.forEach(button => button.addEventListener("click",() => {
  currentRoom = button.dataset.room;
  rooms.forEach(b => b.classList.toggle("active",b === button));
  if (supabase) loadRoom();
  else { $("#room-title").textContent = "# " + currentRoom; $("#room-description").textContent = "Mensajes de la sala " + currentRoom; showEmpty(); }
}));
form.addEventListener("submit",async event => {
  event.preventDefault();
  const content = input.value.trim();
  if (!content) return;
  if (!configured || !supabase) { alert("Primero configura la URL y la clave pública de Supabase en app.js."); return; }
  sendButton.disabled = true;
  const {error} = await supabase.from("messages").insert({room:currentRoom,username,content});
  sendButton.disabled = false;
  if (error) { alert("No se pudo enviar el mensaje. Comprueba las políticas de Supabase."); console.error(error); return; }
  input.value = "";
  input.focus();
});
$("#theme-toggle").addEventListener("click",() => {
  document.body.classList.toggle("light");
  $("#theme-toggle").textContent = document.body.classList.contains("light") ? "☀" : "☾";
});
$("#name-form").addEventListener("submit",event => {
  event.preventDefault();
  const value = $("#name-input").value.trim().slice(0,24);
  if (!value) return;
  username = value;
  localStorage.setItem("fpba1-name",username);
  $("#user-label").textContent = username;
  $(".avatar").textContent = username.charAt(0).toUpperCase();
  nameDialog.close();
});
if (!username) { nameDialog.showModal(); $("#name-input").focus(); }
else { $("#user-label").textContent = username; $(".avatar").textContent = username.charAt(0).toUpperCase(); }
if (configured) {
  supabase = createClient(SUPABASE_URL,SUPABASE_KEY);
  loadRoom();
} else {
  $("#connection-label").textContent = "Pendiente de configurar";
  showEmpty();
}
