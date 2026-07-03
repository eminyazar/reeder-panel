const API_URL = 'https://reps-saxophone-bootleg.ngrok-free.dev';

export async function login(username, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({username, password}),
    });
    if (!response.ok) {
        throw new Error('Login failed');
    }

    return response.json();
}

// Token ile stok ürünlerini çekme fonksiyonu
export async function getItems(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  
  const res = await fetch(`${API_URL}/items?${query}`, {
    method: "GET",
    headers: { 
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    }
  });

  if (!res.ok) {
    throw new Error("Veriler çekilemedi veya oturum süresi doldu.");
  }

  return res.json();
}

export async function getMe(token) {
  const res = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    }
  });

  if (!res.ok) {
    throw new Error("Kullanıcı bilgileri alınamadı.");
  }
  return res.json();
}

export async function deleteItem(token, id) {
  const res = await fetch(`${API_URL}/items/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    }
  });

  if (!res.ok) {
    throw new Error("Silme işlemi başarısız. Yetkiniz yetmiyor olabilir.");
  }
  return true;
}

export async function createItem(token, itemData) {
  const res = await fetch(`${API_URL}/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    },
    body: JSON.stringify(itemData)
  });

  if (!res.ok) {
    throw new Error("Ürün eklenirken bir hata oluştu. Kod benzersiz olmalı.");
  }
  return res.json();
}

export async function updateItem(token, id, itemData) {
  const res = await fetch(`${API_URL}/items/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    },
    body: JSON.stringify(itemData)
  });

  if (!res.ok) {
    throw new Error("Güncelleme işlemi başarısız.");
  }
  return res.json();
}

export async function getClasses(token) {
  const res = await fetch(`${API_URL}/classes`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    }
  });
  if (!res.ok) throw new Error("Türler çekilemedi.");
  return res.json();
}

export async function getWarehouses(token) {
  const res = await fetch(`${API_URL}/warehouses`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    }
  });
  if (!res.ok) throw new Error("Depolar çekilemedi.");
  return res.json();
}