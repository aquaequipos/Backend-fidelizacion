const fs = require('fs');
const path = require('path');
const multer = require('multer');

const storage = multer.diskStorage({
    // esta funcion es para saber donde se va a guardar el archivo recibido
    destination: function (req, file, callback) {
        const pathStorage = path.join(__dirname, '..', 'storage');
        try {
            // crear la carpeta si no existe (recursivo para seguridad)
            fs.mkdirSync(pathStorage, { recursive: true });
        } catch (err) {
            // si no se puede crear la carpeta, informar al callback con el error
            return callback(err);
        }
        callback(null, pathStorage);
    },
    filename: function (req, file, callback) {
        const extension = file.originalname.split('.').pop();
        const filename = `firma-${Date.now()}.${extension}`;
        callback(null, filename);
    },
});

// const storage = multer.memoryStorage();




//uso de middleware para multer

const uploadMiddleware = multer({
    storage
})

module.exports = {uploadMiddleware}