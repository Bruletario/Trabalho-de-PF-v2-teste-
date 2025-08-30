const soccer = (() => {

  const STORAGE_KEY = "liga::times"

  // =============================
  // Persistência 
  // =============================

  // vai no local storage, verifica se existe algum dado salvo, se sim pega a string e converte em objeto, se não retorna []
  const loadTimes = () => {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  }

  // recebe um array de times e salva no local storage convertendo o array em string
  const saveTimes = times =>
    localStorage.setItem(STORAGE_KEY, JSON.stringify(times)) 

  // apaga completamente a chave do local storage que guarda os times
  const clearTimes = () => {
    localStorage.removeItem(STORAGE_KEY)
    console.log("Limpeza concluída.")
  }

  // cria uma lista vazia de times e salva no local storage sobrescrevendo qualquer dado que existia antes
  const resetTimes = () => {
    const times = [];
    saveTimes(times);
    console.log("Times iniciais salvos.");
  };

  // ===================================
  // Crud
  // ===================================

  // recebe a lista atual e um novo time, gera um id único baseado no maior id existente (ou 1 se for o primeiro), 
  // cria o objeto com id e retorna uma nova lista contendo todos os times mais o novo
  const addTimes = (times, newTime) => {
    const newId = times.length > 0
      ? times.reduce((max, time) => (time.id > max ? time.id : max), 0) + 1
      : 1;
    const timeWithId = { ...newTime, id: newId };
    return [...times, timeWithId];
  };

  // percorre a lista de times e se encontrar o id informado aplica as atualizações no objeto retornando uma nova lista, se não encontrar mantém o time como está
  const updateTimes = (times, id, updates) =>
    times.map(time => (time.id === id ? { ...time, ...updates } : time))

  // filtra a lista de times removendo aquele cujo id foi passado e retorna a nova lista sem alterar a original
  const deleteTime = (times, id) =>
    times.filter(time => time.id !== id)

  return {
    loadTimes,
    saveTimes,
    resetTimes,
    clearTimes,
    addTimes,
    updateTimes,
    deleteTime,
  }

})()
