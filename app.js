const cloudName = 'dlmrn3ag7';
const preset = 'practica-upload';

const archivoInput = document.getElementById('archivoInput');
const btnSubir = document.getElementById('btnSubir');
const imgPreview = document.getElementById('imgPreview');
const divPreview = document.getElementById('divPreview');
const pNombreArchivo = document.getElementById('pNombreArchivo');
const divCargando = document.getElementById('divCargando');
const divError = document.getElementById('divError');
const divResultado = document.getElementById('divResultado');
const imgResultado = document.getElementById('imgResultado');
const inputUrl = document.getElementById('inputUrl');
const btnCopiar = document.getElementById('btnCopiar');

let archivoSeleccionado = null;

archivoInput.addEventListener('change', function() {

    divResultado.style.display = 'none';
    divError.style.display = 'none';

    const archivo = archivoInput.files[0];

    if (!archivo.type.startsWith('image/')) {
        divError.textContent = 'ese archivo no es una imagen, elige otro';
        divError.style.display = 'block';
        btnSubir.disabled = true;
        divPreview.style.display = 'none';
        archivoSeleccionado = null;
        return;
    }

    archivoSeleccionado = archivo;

 
    
    const reader = new FileReader();
    reader.onload = function(e) {
        imgPreview.src = e.target.result;
        divPreview.style.display = 'block';
        const kb = (archivo.size / 1024).toFixed(1);
        pNombreArchivo.innerHTML = '<small>' + archivo.name + ' - ' + kb + 'kb</small>';
    }
    reader.readAsDataURL(archivo);

    btnSubir.disabled = false;
});


btnSubir.addEventListener('click', function() {

    if (archivoSeleccionado == null) {
        divError.textContent = 'no has seleccionado ninguna imagen';
        divError.style.display = 'block';
        return;
    }

    btnSubir.disabled = true;
    btnSubir.textContent = 'Subiendo...';
    divCargando.style.display = 'block';
    divError.style.display = 'none';
    divResultado.style.display = 'none';
 
    const datos = new FormData();
    datos.append('file', archivoSeleccionado);
    datos.append('upload_preset', preset);

    const url = 'https://api.cloudinary.com/v1_1/' + cloudName + '/image/upload';

    fetch(url, {
        method: 'POST',
        body: datos
    })
    .then(function(res) {
        if (!res.ok) {
            return res.json().then(function(errData) {
                throw new Error(errData.error.message);
            });
        }
        return res.json();
    })
    .then(function(respuesta) {
        console.log(respuesta);
        imgResultado.src = respuesta.secure_url;
        inputUrl.value = respuesta.secure_url;
        divResultado.style.display = 'block';
    })
    .catch(function(err) {
        divError.textContent = 'Error al subir: ' + err.message;
        divError.style.display = 'block';
        btnSubir.disabled = false;
        btnSubir.textContent = 'Subir';
    })
    .finally(function() {
        divCargando.style.display = 'none';
        if (divResultado.style.display == 'block') {
            btnSubir.textContent = 'Subir';
        }
    });

});


btnCopiar.addEventListener('click', function() {
    navigator.clipboard.writeText(inputUrl.value).then(function() {
        btnCopiar.textContent = 'copiado!';
        setTimeout(function() {
            btnCopiar.textContent = 'Copiar';
        }, 2000);
    });
});