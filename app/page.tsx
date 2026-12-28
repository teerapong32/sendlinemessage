"use client";

import { useEffect, useMemo, useState } from "react";

type Item = { id: string; type: "text" | "image"; value: string; name?: string };
const KEY = "line-chat-sender-campaign-v1";

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random());
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([{ id: makeId(), type: "text", value: "" }]);
  const [campaignName, setCampaignName] = useState("ข้อความแจ้งข่าวลูกค้า");
  const [notice, setNotice] = useState("");
  const [delay, setDelay] = useState(5);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { items?: Item[]; campaignName?: string; delay?: number };
        if (saved.items?.length) setItems(saved.items);
        if (saved.campaignName) setCampaignName(saved.campaignName);
        if (saved.delay) setDelay(saved.delay);
      }
    } catch { /* ignore invalid local draft */ }
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ items, campaignName, delay }));
  }, [items, campaignName, delay]);

  const validItems = useMemo(() => items.filter((item) => item.value.trim()), [items]);

  function updateItem(id: string, value: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, value } : item));
  }
  function addText() {
    setItems((current) => [...current, { id: makeId(), type: "text", value: "" }]);
  }
  function addImage() {
    setItems((current) => [...current, { id: makeId(), type: "image", value: "", name: "" }]);
  }
  async function chooseImage(id: string, file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("กรุณาเลือกไฟล์รูปภาพเท่านั้น");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice("รูปภาพต้องมีขนาดไม่เกิน 5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result || "");
      setItems((current) => current.map((item) => item.id === id ? { ...item, value: data, name: file.name } : item));
      setNotice("เพิ่มรูปภาพแล้ว");
    };
    reader.readAsDataURL(file);
  }
  function removeItem(id: string) {
    setItems((current) => current.length > 1 ? current.filter((item) => item.id !== id) : current);
  }
  function exportCampaign() {
    const payload = { schemaVersion: 1, campaignName, delaySeconds: delay, items: validItems, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "line-oa-campaign.json";
    a.click();
    URL.revokeObjectURL(url);
    setNotice("ดาวน์โหลดชุดข้อความแล้ว");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brandIcon">L</span><div><strong>LINE OA Chat Sender</strong><small>เครื่องมือจัดชุดข้อความสำหรับแชทลูกค้า</small></div></div>
        <span className="status"><i /> บันทึกในเครื่องอัตโนมัติ</span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">CHAT CAMPAIGN WORKSPACE</p>
          <h1>ส่งข้อความถึงลูกค้าผ่านห้องแชท</h1>
          <p className="lead">เตรียมข้อความและรูปภาพหลายรายการเป็นชุดเดียว เพื่อใช้ส่งแยกในแต่ละห้องแชท ไม่ใช่ Broadcast</p>
        </div>
        <div className="introMark">LINE<br/>CHAT</div>
      </section>

      <div className="layout">
        <section className="panel editor">
          <div className="panelHead"><div><span className="step">01</span><h2>จัดเตรียมข้อความ</h2></div><span className="muted">เรียงตามลำดับที่จะส่ง</span></div>
          <label className="fieldLabel" htmlFor="campaign">ชื่อชุดข้อความ</label>
          <input id="campaign" className="textInput" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="เช่น แจ้งโปรโมชันเดือนนี้" />

          <div className="items">
            {items.map((item, index) => (
              <article className="messageItem" key={item.id}>
                <div className="itemTop"><span className="itemNumber">{String(index + 1).padStart(2, "0")}</span><b>{item.type === "text" ? "ข้อความ" : "รูปภาพ"}</b><button className="remove" onClick={() => removeItem(item.id)} aria-label="ลบรายการ">ลบ</button></div>
                {item.type === "text" ? (
                  <textarea value={item.value} onChange={(e) => updateItem(item.id, e.target.value)} placeholder="พิมพ์ข้อความที่ต้องการส่ง..." rows={3} />
                ) : (
                  <div className="uploadArea">
                    {item.value ? <img className="uploadedImage" src={item.value} alt={item.name || "รูปที่แนบ"} /> : <div className="uploadPlaceholder">＋<span>เลือกรูปภาพ</span><small>JPG, PNG, WEBP · ไม่เกิน 5 MB</small></div>}
                    <input aria-label="เลือกรูปภาพ" type="file" accept="image/*" onChange={(e) => chooseImage(item.id, e.target.files?.[0])} />
                    {item.name && <small className="fileName">{item.name}</small>}
                  </div>
                )}
              </article>
            ))}
          </div>
          <div className="addActions"><button className="secondaryButton" onClick={addText}>＋ เพิ่มข้อความ</button><button className="secondaryButton" onClick={addImage}>＋ เพิ่มรูปภาพ</button></div>
          <div className="divider" />
          <div className="panelHead"><div><span className="step">02</span><h2>กำหนดการส่ง</h2></div></div>
          <label className="fieldLabel" htmlFor="delay">เว้นระยะระหว่างห้องแชท</label>
          <div className="delayRow"><input id="delay" type="number" min={5} max={120} value={delay} onChange={(e) => setDelay(Math.max(5, Math.min(120, Number(e.target.value) || 5)))} /><span>วินาทีต่อห้องแชท (ขั้นต่ำ 5 วินาที)</span></div>
          <p className="hint">การเว้นระยะช่วยลดความเสี่ยงจากการส่งถี่เกินไป ควรส่งเฉพาะลูกค้าที่มีสิทธิ์ได้รับข้อความ และปฏิบัติตามข้อกำหนดของ LINE</p>
          <button className="primaryButton" onClick={exportCampaign} disabled={!validItems.length}>ดาวน์โหลดชุดข้อความ (.json) <span>↗</span></button>
          {notice && <p className="notice" role="status">{notice}</p>}
        </section>

        <aside className="sideColumn">
          <section className="panel preview">
            <div className="panelHead"><div><span className="step">03</span><h2>ตัวอย่างข้อความ</h2></div></div>
            <div className="chatPreview">
              <div className="chatHeader"><span className="avatar">OA</span><div><b>ตัวอย่างห้องแชท</b><small>LINE Official Account</small></div></div>
              <div className="chatBody">
                {validItems.length ? validItems.map((item) => item.type === "text" ? <div className="bubble" key={item.id}>{item.value}</div> : <div className="imageBubble" key={item.id}>{item.value ? <img src={item.value} alt="ตัวอย่างรูปภาพ" /> : <span>ยังไม่ได้เลือกรูปภาพ</span>}</div>) : <p className="empty">เพิ่มข้อความหรือรูปภาพเพื่อดูตัวอย่าง</p>}
              </div>
              <div className="chatFooter">ตัวอย่างเท่านั้น · ยังไม่มีการส่งข้อความ</div>
            </div>
          </section>
          <section className="panel recipients">
            <div className="panelHead"><div><span className="step">04</span><h2>การส่งไปยังลูกค้า</h2></div></div>
            <div className="recipientIcon">◎</div>
            <h3>ทุกห้องแชทที่มีอยู่</h3>
            <p>เป้าหมายคือส่งชุดข้อความนี้แบบ 1:1 แยกแต่ละห้องแชท ไม่ใช่ Broadcast</p>
            <ul><li>ตรวจสอบรายชื่อห้องแชทก่อนส่ง</li><li>แสดงผลสำเร็จหรือผิดพลาดรายห้อง</li><li>หยุดการส่งได้เมื่อพบปัญหา</li></ul>
            <div className="warning"><b>ยังไม่เชื่อมต่อการส่งจริง</b><span>ต้องติดตั้งส่วนเสริมเบราว์เซอร์และทดสอบกับหน้า LINE OA จริงก่อน ระบบนี้จะไม่ขอรหัสผ่านหรือคุกกี้ LINE</span></div>
          </section>
        </aside>
      </div>
      <footer>LINE OA Chat Sender · ชุดข้อความถูกเก็บไว้ในเบราว์เซอร์เครื่องนี้</footer>
    </main>
  );
}