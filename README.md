# **Cabeleleila — Sistema de Agendamento**

O **Cabeleleila** é um sistema de agendamento de serviços desenvolvido para auxiliar a Leila na organização e no gerenciamento dos atendimentos de seu salão de beleza.

## **Tecnologias utilizadas**

O projeto foi desenvolvido utilizando as seguintes tecnologias:

* **Backend:** Java 21 e Spring Boot 4.2.0.  
* **Frontend:** Angular 20\.  
* **Banco de dados:** H2 Database, utilizando armazenamento em memória.  
* **Gerenciamento de dependências do backend:** Maven.  
* **Gerenciamento de dependências do frontend:** NPM.

## **Como executar o projeto localmente**

### **1\. Pré-requisitos**

Antes de iniciar, certifique-se de que as seguintes tecnologias estejam instaladas em sua máquina:

* **Java JDK 21:** necessário para executar a aplicação Spring Boot.  
* **Node.js:** necessário para executar o ambiente de desenvolvimento do Angular. Recomenda-se utilizar uma versão compatível com o Angular 20 (Node.js 20.19.0 ou superior, conforme a faixa de compatibilidade).  
* **NPM:** gerenciador de pacotes instalado juntamente com o Node.js.

Para verificar se as instalações foram realizadas corretamente, execute os seguintes comandos no terminal:

```
java -version
node -v
npm -v
```

**Observação:** não é necessário instalar o Maven separadamente, pois o projeto disponibiliza o Maven Wrapper (`mvnw`).

### **2\. Executando o Backend (API)**

O backend está localizado na pasta `backend/agendamento`.

**Passo 1:** abra um terminal na raiz do projeto e navegue até a pasta do backend:

```
cd backend/agendamento
```

**Passo 2:** execute a aplicação utilizando o Maven Wrapper:

No Linux ou WSL:

```
chmod +x mvnw
./mvnw spring-boot:run
```

No Windows:

```
mvnw.cmd spring-boot:run
```

Outra alternativa é abrir a pasta `backend/agendamento` no IntelliJ IDEA e executar a classe principal `AgendamentoApplication.java`, localizada em `src/main/java/com/cabeleleila/agendamento/`.

Após a inicialização, a API estará disponível no endereço configurado na aplicação.

### **3\. Executando o Frontend**

O frontend foi desenvolvido utilizando Angular 20 e está localizado na pasta `frontend/agendamento-front`.

**Passo 1:** abra um novo terminal (mantenha o backend em execução) e navegue até a pasta do frontend:

```
cd frontend/agendamento-front
```

**Passo 2:** instale as dependências do projeto:

```
npm install
```

**Passo 3:** inicie o servidor de desenvolvimento:

```
npx ng serve
```

Após a compilação, o frontend estará disponível, por padrão, no endereço:

[http\://localhost:4200](http://localhost:4200)

## **Observações importantes**

* O backend e o frontend devem permanecer em execução simultaneamente para que o sistema funcione corretamente.  
* O banco de dados H2 é executado em memória, portanto, os dados armazenados são perdidos quando a aplicação backend é encerrada.  
* Certifique-se de que as configurações de comunicação entre o frontend e o backend estejam apontando para o endereço e a porta corretos da API.  
* Caso ocorram erros durante a instalação das dependências, verifique as versões do Node.js e do Java instaladas.
  
## Fotos




## Credenciais
O sistema conta com um único Administrador, a Leila, cujas credenciais são:
- login: admin@cabeleleila.com
- senha> admin123
