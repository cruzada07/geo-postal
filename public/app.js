const btnLocate = document.getElementById('btn-locate');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');
const mapWrapper = document.getElementById('map-wrapper');

let map = null;
let marker = null;

btnLocate.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    statusEl.textContent = 'Tu navegador no soporta la API de Geolocalización.';
    return;
  }

  resultEl.hidden = true;
  statusEl.textContent = 'Obteniendo ubicación...';
  btnLocate.disabled = true;

  navigator.geolocation.getCurrentPosition(
    onGeoSuccess,
    onGeoError,
    {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 0
    }
  );
});

function onGeoSuccess(position) {
  const { latitude, longitude, accuracy } = position.coords;
  statusEl.textContent = `Coordenadas obtenidas (±${Math.round(accuracy)} m). Consultando...`;
  updateMap(latitude, longitude);
  getPostalCode(latitude, longitude);
}

function onGeoError(error) {
  btnLocate.disabled = false;
  const messages = {
    [error.PERMISSION_DENIED]: 'Permiso denegado. Habilita la ubicación en tu navegador.',
    [error.POSITION_UNAVAILABLE]: 'Ubicación no disponible en este dispositivo.',
    [error.TIMEOUT]: 'Tiempo de espera agotado.'
  };
  statusEl.textContent = messages[error.code] || `Error: ${error.message}`;
}

function updateMap(lat, lon) {
  mapWrapper.hidden = false;

  if (!map) {
    map = L.map('map').setView([lat, lon], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    marker = L.marker([lat, lon], { draggable: true }).addTo(map);

    // Al arrastrar el pin manualmente
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      statusEl.textContent = 'Consultando nueva ubicación...';
      getPostalCode(pos.lat, pos.lng);
    });

    // Al hacer clic en cualquier punto del mapa
    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      statusEl.textContent = 'Consultando nueva ubicación...';
      getPostalCode(e.latlng.lat, e.latlng.lng);
    });
  } else {
    map.setView([lat, lon], 16);
    marker.setLatLng([lat, lon]);
  }

  // Asegurar que Leaflet calcule bien el tamaño tras quitar [hidden]
  setTimeout(() => map.invalidateSize(), 50);
}

async function getPostalCode(lat, lon) {
  const endpoint = new URL('https://nominatim.openstreetmap.org/reverse');
  endpoint.search = new URLSearchParams({
    format: 'jsonv2',
    lat,
    lon,
    zoom: '18',
    addressdetails: '1'
  }).toString();

  try {
    const response = await fetch(endpoint, {
      headers: {
        'Accept': 'application/json',
        'Accept-Language': 'es'
      }
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();
    renderResult(data);
  } catch (error) {
    resultEl.hidden = true;
    statusEl.textContent = `No se pudo obtener la dirección: ${error.message}`;
  } finally {
    btnLocate.disabled = false;
  }
}

function renderResult(data) {
  if (data.error) {
    resultEl.hidden = true;
    statusEl.textContent = `Sin resultados geográficos: ${data.error}`;
    return;
  }

  const address = data.address ?? {};
  const postcode = address.postcode;

  if (!postcode) {
    resultEl.hidden = true;
    statusEl.textContent = 'OpenStreetMap no tiene un código postal registrado en este punto.';
    return;
  }

  const district = address.city_district || address.suburb || address.town || address.city || '';
  const country = address.country || '';

  const cleanAddressParts = [
    address.road,
    address.neighbourhood || address.suburb,
    district,
    address.city
  ].filter(Boolean);

  resultEl.replaceChildren();

  const codeLabel = document.createElement('p');
  codeLabel.className = 'postal-code';
  codeLabel.textContent = postcode;

  const locationDetail = document.createElement('p');
  locationDetail.className = 'location-detail';
  locationDetail.textContent = `${district}${country ? `, ${country}` : ''}`;

  const fullAddress = document.createElement('small');
  fullAddress.textContent = [...new Set(cleanAddressParts)].join(', ');

  resultEl.append(codeLabel, locationDetail, fullAddress);
  resultEl.hidden = false;
  statusEl.textContent = 'Ubicación resuelta con éxito.';
}