document.addEventListener("DOMContentLoaded", () => {
  // pega seções e links do menu
  const sections = document.querySelectorAll("section")
  const menuLinks = document.querySelectorAll(".menu li a")

  // home: corpo da tabela
  const standingsBody = document.getElementById("standingsBody")

  // times: cards e info
  const cards = document.getElementById("team-cards")
  const info = document.getElementById("time-info")

  // cadastro de time
  const formCadastrar = document.getElementById("form-cadastrar")

  // partidas
  const formPartida = document.getElementById("form-partida")
  const selHome = document.getElementById("matchHome")
  const selAway = document.getElementById("matchAway")
  const inpHomeGoals = document.getElementById("matchHomeGoals")
  const inpAwayGoals = document.getElementById("matchAwayGoals")
  const matchesList = document.getElementById("matches-list")

  // chave de armazenamento de partidas e helpers de load/save
  const STORAGE_MATCHES = "liga::partidas"

  // carrega as partidas do localStorage, retorna [] se não tiver nada
  const loadMatches = () => JSON.parse(localStorage.getItem(STORAGE_MATCHES) || "[]")

  // salva uma lista de partidas no localStorage em formato de string
  const saveMatches = (matches) => localStorage.setItem(STORAGE_MATCHES, JSON.stringify(matches))

  // pega lista de times usando a lib, garante [] se der problema
  const getTimes = () => {
    let times = soccer.loadTimes()
    if (!Array.isArray(times)) times = []
    return times
  }

  // salva lista de times chamando a lib
  const setTimes = (times) => soccer.saveTimes(times)

  // monta a classificação a partir dos times e partidas
  const computeTable = () => {
    const teams = getTimes() // carrega todos os times cadastrados
    const matches = loadMatches() // carrega todas as partidas jogadas

    // inicializa tabela com dados zerados
    const table = teams.map(t => ({
      id: t.id, name: t.name,
      played: 0, wins: 0, draws: 0, losses: 0,
      gf: 0, ga: 0, points: 0
    }))

    // percorre cada partida e atualiza estatísticas dos times
    matches.forEach(m => {
      const home = table.find(t => t.id === m.homeId)
      const away = table.find(t => t.id === m.awayId)
      if (!home || !away) return

      // jogos e gols
      home.played++; away.played++
      home.gf += m.homeGoals; home.ga += m.awayGoals
      away.gf += m.awayGoals; away.ga += m.homeGoals

      // vitórias, empates, derrotas e pontos
      if (m.homeGoals > m.awayGoals) { home.wins++; away.losses++; home.points += 3 }
      else if (m.homeGoals < m.awayGoals) { away.wins++; home.losses++; away.points += 3 }
      else { home.draws++; away.draws++; home.points++; away.points++ }
    })

    // calcula saldo de gols
    table.forEach(t => t.gd = t.gf - t.ga)

    // ordena classificação
    return table.sort((a,b)=>{
      if (b.points !== a.points) return b.points - a.points
      if (b.gd !== a.gd) return b.gd - a.gd
      if (b.gf !== a.gf) return b.gf - a.gf
      return a.name.localeCompare(b.name)
    })
  }

  // renderiza a tabela de classificação na Home
  const renderStandings = () => {
    const table = computeTable()
    standingsBody.innerHTML = ""
    if (table.length === 0) {
      const tr = document.createElement("tr")
      tr.innerHTML = `<td colspan="10">Nenhum time/partida cadastrado ainda.</td>`
      standingsBody.appendChild(tr)
      return
    }
    table.forEach((row, i) => {
      const tr = document.createElement("tr")
      tr.innerHTML = `
        <td>${i+1}</td>
        <td>${row.name}</td>
        <td>${row.played}</td>
        <td>${row.wins}</td>
        <td>${row.draws}</td>
        <td>${row.losses}</td>
        <td>${row.gf}</td>
        <td>${row.ga}</td>
        <td>${row.gd}</td>
        <td><b>${row.points}</b></td>
      `
      standingsBody.appendChild(tr)
    })
  }

  // renderiza os cards dos times
  const renderCards = () => {
    const times = getTimes()
    cards.innerHTML = ""
    if (times.length === 0) {
      cards.innerHTML = `<p>Nenhum time cadastrado ainda.</p>`
      return
    }

    times.forEach(team => {
      const card = document.createElement("div")
      card.className = "team-card"
      card.innerHTML = `
        <img class="team-logo" src="${team.badge || "https://via.placeholder.com/100"}" alt="${team.name}">
        <h3>${team.name}</h3>
        <p>${team.nickname}</p>
        <div class="team-actions">
          <button class="btn update">🔄 Atualizar</button>
          <button class="btn delete">🗑️ Deletar</button>
        </div>
      `

      // botão de atualizar nome do time
      card.querySelector(".update").addEventListener("click", () => {
        const newName = prompt("Novo nome do time:", team.name)
        if (!newName) return
        const updated = soccer.updateTimes(getTimes(), team.id, { name: newName })
        setTimes(updated)
        renderCards(); renderStandings(); renderMatchesUI()
      })

      // botão de deletar time e suas partidas
      card.querySelector(".delete").addEventListener("click", () => {
        if (!confirm(`Deseja deletar o time ${team.name}?`)) return
        const updated = soccer.deleteTime(getTimes(), team.id)
        setTimes(updated)
        const matches = loadMatches().filter(m => m.homeId !== team.id && m.awayId !== team.id)
        saveMatches(matches)
        renderCards(); renderStandings(); renderMatchesUI()
      })

      // clique no card mostra detalhes do time
      card.addEventListener("click", () => {
        info.innerHTML = `
          <h2>${team.name}</h2>
          <p><b>Fundação:</b> ${team.foundation || "-"}</p>
          <p><b>Apelido:</b> ${team.nickname || "-"}</p>
          <p><b>Maior ídolo:</b> ${team.bestPlayer || "-"}</p>
          <p><b>Cores:</b> ${team.color || "-"}</p>
        `
      })

      cards.appendChild(card)
    })
  }

  // evento de cadastro de novo time
  formCadastrar.addEventListener("submit", (e) => {
    e.preventDefault()
    const times = getTimes()
    const newTime = {
      name: document.getElementById("timeName").value,
      foundation: parseInt(document.getElementById("timeFoundation").value),
      nickname: document.getElementById("timeNickname").value,
      bestPlayer: document.getElementById("timeBestPlayer").value,
      color: document.getElementById("timeColor").value,
      badge: document.getElementById("timeBadge").value
    }
    const updated = soccer.addTimes(times, newTime) // usa a lib para criar lista nova
    soccer.saveTimes(updated) // salva lista atualizada
    formCadastrar.reset()
    alert("✅ Time cadastrado com sucesso!")
    renderCards(); renderMatchesUI(); renderStandings()
  })

  // renderiza partidas e popular selects
  const renderMatchesUI = () => {
    const times = getTimes()
    const matches = loadMatches()

    // preenche selects com times cadastrados
    selHome.innerHTML = ""
    selAway.innerHTML = ""
    times.forEach(t => {
      selHome.innerHTML += `<option value="${t.id}">${t.name}</option>`
      selAway.innerHTML += `<option value="${t.id}">${t.name}</option>`
    })

    // lista as partidas jogadas
    matchesList.innerHTML = ""
    matches.forEach(m => {
      const home = times.find(t => t.id === m.homeId)?.name || "?"
      const away = times.find(t => t.id === m.awayId)?.name || "?"
      const li = document.createElement("li")
      li.textContent = `${home} ${m.homeGoals} x ${m.awayGoals} ${away}`
      matchesList.appendChild(li)
    })
  }

  // evento de adicionar partida
  formPartida.addEventListener("submit", (e) => {
    e.preventDefault()
    const homeId = parseInt(selHome.value)
    const awayId = parseInt(selAway.value)
    if (homeId === awayId) {
      alert("Selecione times diferentes.")
      return
    }
    const match = {
      homeId,
      awayId,
      homeGoals: parseInt(inpHomeGoals.value),
      awayGoals: parseInt(inpAwayGoals.value)
    }
    const matches = loadMatches()
    matches.push(match)
    saveMatches(matches)
    formPartida.reset()
    alert("✅ Partida registrada!")
    renderMatchesUI(); renderStandings()
  })

  // eventos de navegação do menu
  menuLinks.forEach(link => {
    link.addEventListener("click", (ev) => {
      ev.preventDefault()
      const sectionId = link.getAttribute("data-section")
      menuLinks.forEach(l => l.classList.remove("active"))
      link.classList.add("active")
      sections.forEach(s => s.classList.remove("active"))
      document.getElementById(sectionId).classList.add("active")

      if (sectionId === "home") renderStandings()
      if (sectionId === "times") { renderCards(); info.innerHTML = "" }
      if (sectionId === "partidas") renderMatchesUI()
    })
  })

  // inicialização da tela chamando os renders
  renderStandings()
  renderCards()
  renderMatchesUI()
})
