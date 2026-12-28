/* Shared pure contracts for Studio; also imported directly by formal checks. */
(function (root) {
  const canExport = state => state.invalidKeys.length === 0;
  const invalidate = state => ({...state,revision:state.revision + 1,notice:'none'});
  function create(values, storageAvailable = true, category = 'color') {
    return {values:{...values},saved:{...values},invalidKeys:[],storageAvailable,category,revision:0,attempt:0,notice:'none'};
  }
  function edit(state,{key,value,valid}) {
    const invalidKeys = state.invalidKeys.filter(item=>item !== key);
    if (!valid) invalidKeys.push(key);
    return {...invalidate(state),values:valid ? {...state.values,[key]:value} : state.values,invalidKeys};
  }
  function persist(state,success) {
    return {...state,storageAvailable:success,saved:success ? {...state.values} : state.saved};
  }
  function reset(state,defaults) {
    return {...invalidate(state),values:{...defaults},invalidKeys:[]};
  }
  function category(state,name) {
    return state.category === name ? state : {...invalidate(state),category:name};
  }
  function beginCopy(state,requireValid = true) {
    if (requireValid && !canExport(state)) return {state,ticket:null};
    const next = {...state,attempt:state.attempt + 1,notice:'none'};
    return {state:next,ticket:{revision:next.revision,attempt:next.attempt,requireValid}};
  }
  function currentCopy(state,ticket) {
    return Boolean(ticket && ticket.revision === state.revision && ticket.attempt === state.attempt && (!ticket.requireValid || canExport(state)));
  }
  function finishCopy(state,ticket,outcome) {
    return currentCopy(state,ticket) ? {...state,notice:outcome} : state;
  }
  root.AgenticStudioState = Object.freeze({create,edit,persist,reset,category,canExport,beginCopy,currentCopy,finishCopy});
})(globalThis);
