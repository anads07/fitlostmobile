document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault(); 

        const emailInput = document.getElementById('email');
        const codigoInput = document.getElementById('codigo');

        const emailValue = emailInput.value.trim();
        const codigoValue = codigoInput.value.trim();

        // Validação básica do email (com base na presença de '@')
        if (!emailValue.includes('@')) {
            alert('Por favor, insira um endereço de e-mail válido.');
            emailInput.focus();
            return;
        }

        // Validação básica do código (verifica se é um número)
        if (isNaN(codigoValue) || codigoValue === '') {
            alert('Por favor, insira um código de academia válido (apenas números).');
            codigoInput.focus();
            return;
        }

        alert('Login validado com sucesso! Redirecionando...');
        window.location.href = 'principal.html'; 
    });
});