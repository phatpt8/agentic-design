// A deterministic test double, not a model or a provider integration.
export const adapter = {
  async complete(request) {
    if (!request.messages.length) return {kind:'question',question:'Where should the form submit?'};
    if (request.messages.at(-1)?.content !== '/contact') return {kind:'blocked',reason:'Endpoint not supplied.'};
    return {kind:'result',summary:'A basic form',html:'<form action="/contact" method="post"><button type="submit">Send</button></form>',css:'',js:'',limitations:['Server validation is required.']};
  },
};
