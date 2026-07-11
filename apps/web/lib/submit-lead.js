export async function submitLead(payload) {
  const res = await fetch("/lead.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  let data = {};
  try {
    data = await res.json();
  } catch (error) {
    data = {};
  }

  if (!res.ok || !data.ok) {
    const message = data.error || "Не удалось отправить заявку. Попробуйте позже.";
    throw new Error(message);
  }

  return data;
}

export function whatsappHref(lines) {
  const text = (Array.isArray(lines) ? lines.filter(Boolean).join("\n") : String(lines));
  return `https://wa.me/79630844786?text=${encodeURIComponent(text)}`;
}
