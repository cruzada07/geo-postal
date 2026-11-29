const btnLocate = document.getElementById('btn-locate');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');

btnLocate.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    statusEl.textContent = 'Tu navegador no soporta la API de Geolocalización.';
    return;
  }

  statusEl.textContent = 'Solicitando permiso y calculando coordenadas...';
  btnLocate.disabled = true;

  const geoOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  navigator.geolocation.getCurrentPosition(
    onGeoSuccess,
    onGeoError,
    geoOptions
  );
});

function onGeoSuccess(position) {
  const { latitude, longitude, accuracy } = position.coords;

  statusEl.textContent = `Coordenadas obtenidas (±${Math.round(accuracy)}m). Consultando código postal...`;
  btnLocate.disabled = false;

  console.log('Coordenadas crudas:', { latitude, longitude, accuracy });
  // Aquí llamaremos a la API de Nominatim en el Paso 4
}

function onGeoError(error) {
  btnLocate.disabled = false;

  switch (error.code) {
    case error.PERMISSION_DENIED:
      statusEl.textContent = 'Permiso denegado. Habilita la ubicación en tu navegador para continuar.';
      break;
    case error.POSITION_UNAVAILABLE:
      statusEl.textContent = 'Ubicación no disponible. El dispositivo no pudo determinar su posición.';
      break;
    case error.TIMEOUT:
      statusEl.textContent = 'Tiempo de espera agotado al intentar obtener tu ubicación.';
      break;
    default:
      statusEl.textContent = `Error desconocido de geolocalización: ${error.message}`;
  }
}

function onGeoSuccess(position) {
  const { latitude, longitude, accuracy } = position.coords;

  statusEl.textContent = `Coordenadas obtenidas (±${Math.round(accuracy)}m). Consultando código postal...`;
  
  // Llamamos a nuestra función asíncrona pasando las coordenadas
  getPostalCode(latitude, longitude);
}

async function getPostalCode(lat, lon) {
  const endpoint = new URL('https://nominatim.openstreetmap.org/reverse');
  
  endpoint.search = new URLSearchParams({
    format: 'jsonv2',
    lat: lat,
    lon: lon,
    zoom: '18',
    addressdetails: '1'
  }).toString();

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Accept-Language': 'es'
      }
    });

    if (!response.ok) {
      throw new Error(`Error HTTP del servidor: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    renderResult(data);

  } catch (error) {
    statusEl.textContent = `No se pudo obtener la dirección: ${error.message}`;
  } finally {
    btnLocate.disabled = false;
  }
}

function renderResult(data) {
  // 1. Validar si Nominatim encontró una entidad geográfica para esas coordenadas
  if (data.error) {
    resultEl.hidden = true;
    statusEl.textContent = `Sin resultados geográficos: ${data.error}`;
    return;
  }

  // 2. Extraer campos de forma defensiva (Optional Chaining + Nullish Coalescing)
  const address = data.address ?? {};
  const postcode = address.postcode;

  // 3. Caso real: Coordenadas válidas en una zona sin código postal mapeado
  if (!postcode) {
    resultEl.hidden = true;
    const placeName = data.display_name || 'esta ubicación';
    statusEl.textContent = `Ubicación detectada (${placeName}), pero OpenStreetMap no tiene un código postal registrado aquí.`;
    return;
  }

  // 4. Construir el árbol DOM de forma segura (sin innerHTML)
  const locality = address.city || address.town || address.village || address.suburb || 'Localidad no especificada';
  const country = address.country || '';

  resultEl.replaceChildren();

  const codeLabel = document.createElement('p');
  codeLabel.className = 'postal-code';
  codeLabel.textContent = postcode;

  const locationDetail = document.createElement('p');
  locationDetail.className = 'location-detail';
  locationDetail.textContent = `${locality}${country ? `, ${country}` : ''}`;

  const fullAddress = document.createElement('small');
  fullAddress.textContent = data.display_name;

  resultEl.append(codeLabel, locationDetail, fullAddress);
  resultEl.hidden = false;
  statusEl.textContent = 'Ubicación resuelta con éxito.';
}