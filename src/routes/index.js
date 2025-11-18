const express = require('express');
const fs = require('fs');
const router = express.Router();


PATH_ROUTES= __dirname


//esto sirve para remover extensiones y el sufijo .route
const removeExtension = (filename) => {
  return filename.replace('.route.js', '').replace('.js', '');
}

//y esto es para las rutas de forma dinamica

fs.readdirSync(PATH_ROUTES).filter((file)=>{
    const name = removeExtension(file)
    if(name !=='index'){
      router.use(`/${name}`, require(`./${file}`))
    }  
}) 

// Registrar manualmente la ruta de storage si no se detecta automáticamente
router.use('/storage', require('./storage.route'));




module.exports = router

