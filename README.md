# Cabeleleila — Sistema de Agendamento

O **Cabeleleila** é um sistema de agendamento de serviços desenvolvido para auxiliar a Leila na organização e no gerenciamento dos atendimentos de seu salão de beleza.

## Tecnologias utilizadas

O projeto foi desenvolvido utilizando as seguintes tecnologias:

* **Backend:** Java 21 e Spring Boot 4.2.0.
* **Frontend:** Angular 20.
* **Banco de dados:** H2 Database, utilizando armazenamento em memória.
* **Gerenciamento de dependências do backend:** Maven.
* **Gerenciamento de dependências do frontend:** NPM.
* **Arquitetura**: em camadas

## Como executar o projeto localmente

### 1. Pré-requisitos

Antes de iniciar, certifique-se de que as seguintes tecnologias estejam instaladas em sua máquina:

* **Java JDK 21:** necessário para executar a aplicação Spring Boot.
* **Node.js:** necessário para executar o ambiente de desenvolvimento do Angular. Recomenda-se utilizar uma versão compatível com o Angular 20 (Node.js 20.19.0 ou superior, conforme a faixa de compatibilidade).
* **NPM:** gerenciador de pacotes instalado juntamente com o Node.js.

Para verificar se as instalações foram realizadas corretamente, execute os seguintes comandos no terminal:

```bash
java -version
node -v
npm -v
```

**Observação:** não é necessário instalar o Maven separadamente, pois o projeto disponibiliza o Maven Wrapper (`mvnw`).

### 2. Executando o Backend (API)

O backend está localizado na pasta `backend/agendamento`.

**Passo 1:** abra um terminal na raiz do projeto e navegue até a pasta do backend:

```bash
cd backend/agendamento
```

**Passo 2:** execute a aplicação utilizando o Maven Wrapper:

No Linux ou WSL:

```bash
chmod +x mvnw
./mvnw spring-boot:run
```

No Windows:

```bash
mvnw.cmd spring-boot:run
```

Outra alternativa é abrir a pasta `backend/agendamento` no IntelliJ IDEA e executar a classe principal `AgendamentoApplication.java`, localizada em `src/main/java/com/cabeleleila/agendamento/`.

Após a inicialização, a API estará disponível no endereço configurado na aplicação.

### 3. Executando o Frontend

O frontend foi desenvolvido utilizando Angular 20 e está localizado na pasta `frontend/agendamento-front`.

**Passo 1:** abra um novo terminal (mantenha o backend em execução) e navegue até a pasta do frontend:

```bash
cd frontend/agendamento-front
```

**Passo 2:** instale as dependências do projeto:

```bash
npm install
```

**Passo 3:** inicie o servidor de desenvolvimento:

```bash
ng serve
```

Após a compilação, o frontend estará disponível, por padrão, no endereço: <http://localhost:4200>

## Observações importantes

* O backend e o frontend devem permanecer em execução simultaneamente para que o sistema funcione corretamente.
* O banco de dados H2 é executado em memória, portanto, os dados armazenados são perdidos quando a aplicação backend é encerrada.
* Certifique-se de que as configurações de comunicação entre o frontend e o backend estejam apontando para o endereço e a porta corretos da API.
* Caso ocorram erros durante a instalação das dependências, verifique as versões do Node.js e do Java instaladas.

## Fotos

As imagens e o vídeo de demonstração ficam na pasta [`fotos/`](fotos/), na raiz do repositório.

### Acesso ao sistema

#### Página inicial

![Página inicial do sistema](fotos/PaginaInicial.png)

Tela de entrada do sistema, onde o usuário informa e-mail e senha para acessar a conta.

#### Criar conta

![Tela de criação de conta](fotos/TelaCriarConta.png)

Formulário de cadastro de novos clientes, com nome, e-mail, telefone, senha e confirmação de senha. Após o cadastro, o usuário já entra no sistema.

### Visão do cliente

#### Criar agendamento

![Tela de criação de agendamento do cliente](fotos/TelaCriarAgendamento.png)

O cliente escolhe o serviço, o dia, o horário e informa o telefone de contato. O sistema bloqueia horários que já estão ocupados.

#### Alerta de agendamento no mesmo mês

![Alerta de agendamento existente no mês](fotos/AlertaAgendamento.png)

Ao escolher uma data, se o cliente já tiver um agendamento naquele mês, o sistema exibe um aviso sugerindo marcar o novo serviço no mesmo dia.

#### Histórico de agendamentos

![Tela de histórico do cliente](fotos/TelaHistorico.png)

Lista dos agendamentos do cliente, organizada por mês, com navegação entre os meses e indicação de quais já foram concluídos. Por funcionar como histórico, o cliente não pode excluir agendamentos.

#### Detalhes do agendamento

![Tela de detalhes do agendamento](fotos/TelaDetalhes.png)

Exibe as informações completas de um agendamento (número, cliente, telefone, serviço, data e hora e data de registro) e permite alterá-lo.

#### Alteração não permitida

![Aviso de alteração não permitida](fotos/TelaNaoAlterar.png)

Alterações só são permitidas até 2 dias antes do atendimento. Depois desse prazo, é necessário ligar para o salão para remarcar.

### Visão da administradora

#### Criar agendamento (administradora)

![Tela de criação de agendamento da administradora](fotos/TelaCriarAgendamentoAdm.png)

A administradora pode criar agendamentos em nome de qualquer cliente, informando o nome do cliente no formulário.

#### Histórico completo (administradora)

![Tela de histórico da administradora](fotos/TelaHistoricoAdm.png)

A administradora visualiza os agendamentos de todos os clientes, pode alterá-los sem a restrição do prazo de 2 dias e também pode excluí-los.

### Vídeo de demonstração

[Assistir ao vídeo de utilização do sistema](https://drive.google.com/file/d/1kzccNoauKvyxNLOt1iZJkCUqHy6JQUIi/view?usp=sharing)

## Credenciais

O sistema conta com um único Administrador, a Leila, cujas credenciais são:

- **Login:** admin@cabeleleila.com
- **Senha:** admin123
