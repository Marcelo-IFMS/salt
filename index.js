const express = require("express")
const crypto = require('crypto');
const session = require('express-session');

const app = express()

//caso queira utilizar paginas html com diretório /views
app.set('view engine','ejs')
app.set('views','./views')

//criar uma Função para criptografar
function sha1Hex(text) {
    return crypto.createHash('sha1').update(text, 'utf8').digest('hex');
}

//necessário para utilizar as o request conter as variavéis body e params
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//necessário para criar variáveis de sessão
app.use(session({
    secret: 'senha',
    resave: false,
    saveUninitialized: true
}));

//Página Inicial abre um form para inserir uma senha, submit para a página /senha (method POST)
app.get("/", (req, res) => {
    //verifica se foi redirecionado da pagina testasenha com a senha = ok
    if(req.query.senha){
        res.send("<p><h1>Senha Correta</h1></p><p><h3>Informe uma nova senha:</h3></p><form method='post' action='/senha'><input name='senha'><input type='hidden' name='url' value='" + req.originalUrl + "'><input type='submit' value='Submit'></form>");
    }else{
    //aqui se entrar sem query na url
    req.session.date=Date.now()
    res.send("<h1>Informa uma senha para criptografia</h1><form method='post' action='/senha'><input name='senha'><input type='hidden' name='url' value='" + req.originalUrl + "'><input type='submit' value='Submit'></form>");
}})
//aqui criptografa a senha chamando uma função e redirecionando para o /testasenha
app.post("/senha", (req, res, next) => {
    //senha, recebe a senha no corpo do request e cria o hash da senha informada,
    // depois cria o salt com timestamp que pode ser um campo do banco gravado
    let senha = sha1Hex(req.body.senha);//criptografa
    senha = sha1Hex(); //salt
    
    req.session.date=req.session.date//encaminha novamente a senha pela session
    req.session.senha = senha//encaminha o hash+salt senha pela session
    const url = req.body.url;
    res.redirect("/testasenha"); //redireciona para o site
});
app.get("/testasenha", (req, res) => {
    if (!req.query.senha){//verifica se uma senha de comparação não foi encaminhada via get
        res.send("<p>O Hash gerado é: "+ req.session.senha+" </p><p>Inform a senha para a página inicial: </p><form method='get' action='/testasenha'><input name='senha'><input type='submit' value='Submit'></form>");
    }else{ // se a senha de comparação existe
        let compara = sha1Hex(req.query.senha);
        console.log(compara)
        compara =  sha1Hex();
        if (compara === req.session.senha){
            res.redirect("/?senha=ok")
        }else{
            res.send("<p><h1>Senha Incorreta</h1></p><p><table style='font-family:Courier New'><tr><td>O Hash incial é: </td><td>"+ req.session.senha+"</td></tr><tr><td>O atual é:</td><td>"+compara+"</td></tr></table> <p>Inform a senha para comparação: </p><form method='get' action='/testasenha'><input name='senha'><input type='submit' value='Submit'></form>");  
        }
    }
})
app.listen(3000)