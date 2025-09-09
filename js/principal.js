// URL base da API
const API_URL = 'http://hackathon.tecnologia.ws/api';

document.addEventListener('DOMContentLoaded', () => {
    // Referências dos elementos do DOM para manipulação
    const itemsGrid = document.getElementById('itemsGrid');
    const searchInput = document.getElementById('searchInput');
    const addItemBtn = document.getElementById('addItemBtn');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // Referências dos modais e seus botões
    const detailsModal = document.getElementById('detailsModal');
    const formModal = document.getElementById('formModal');
    const closeDetailsModal = document.getElementById('closeDetailsModal');
    const closeFormModal = document.getElementById('closeFormModal');
    const editItemBtn = document.getElementById('editItemBtn');
    const claimItemBtn = document.getElementById('claimItemBtn');
    
    // Referências do formulário e seus campos
    const itemForm = document.getElementById('itemForm');
    const itemPhoto = document.getElementById('itemPhoto');
    const itemName = document.getElementById('itemName');
    const itemDescription = document.getElementById('itemDescription');
    const submitBtn = document.getElementById('submitBtn');
    const formTitle = document.getElementById('formTitle');
    const photoLabel = document.getElementById('photoLabel');

    let currentItems = []; // Armazena a lista completa de itens
    let selectedItemId = null; // ID do item para edição/detalhes
    let activeFilter = 'all'; // Filtro ativo (all, LOST, FOUND)

    // Funções para abrir e fechar os modais
    const openModal = (modal) => {
        modal.style.display = 'flex';
    };

    const closeModal = (modal) => {
        modal.style.display = 'none';
        itemForm.reset();
        photoLabel.style.backgroundImage = 'none';
        photoLabel.innerHTML = '<img src="../assets/add.png" alt="Adicionar Foto" class="add-photo-icon">';
    };

    closeDetailsModal.onclick = () => closeModal(detailsModal);
    closeFormModal.onclick = () => closeModal(formModal);
    addItemBtn.onclick = () => {
        formTitle.textContent = 'ADICIONAR NOVO ITEM';
        submitBtn.textContent = 'ADICIONAR ITEM';
        selectedItemId = null; // Reseta o ID para o modo de criação
        openModal(formModal);
    };

    // Busca os itens da API e os armazena
    const fetchItems = async () => {
        itemsGrid.innerHTML = `<p style="text-align: center; color: #fff;">Carregando itens...</p>`;
        try {
            const response = await fetch(`${API_URL}/items`);
            if (!response.ok) {
                throw new Error(`Erro na rede: ${response.status} ${response.statusText}`);
            }
            const items = await response.json();
            currentItems = items;
            filterAndRenderItems();
        } catch (error) {
            console.error('Erro ao carregar itens:', error);
            itemsGrid.innerHTML = `<p style="text-align: center; color: red;">Não foi possível carregar os itens. Verifique a conexão ou tente novamente.</p>`;
        }
    };

    // Filtra e renderiza os itens na tela com base na pesquisa e nos filtros
    const filterAndRenderItems = () => {
        const searchTerm = searchInput.value.toLowerCase();
        let filteredItems = currentItems;

        // Aplica o filtro de status
        if (activeFilter !== 'all') {
            filteredItems = filteredItems.filter(item => item.status === activeFilter);
        }

        // Aplica o filtro de pesquisa por nome
        if (searchTerm) {
            filteredItems = filteredItems.filter(item => 
                item.name.toLowerCase().includes(searchTerm)
            );
        }

        renderItems(filteredItems);
    };

    // Adiciona o evento de clique nos botões de filtro
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            activeFilter = button.dataset.filter;
            filterAndRenderItems();
        });
    });

    // Renderiza os itens na grade principal
    const renderItems = (items) => {
        itemsGrid.innerHTML = '';
        if (items.length === 0) {
            itemsGrid.innerHTML = `<p style="text-align: center; width: 100%;">Nenhum item encontrado.</p>`;
            return;
        }

        items.forEach(item => {
            const itemCard = document.createElement('div');
            itemCard.className = 'item-card';
            itemCard.dataset.id = item.id;
            
            // Converte a imagem base64 para URL
            const imageUrl = `data:${item.mime_type};base64,${item.photo}`;
            const statusClass = item.status === 'LOST' ? 'status-lost' : 'status-found';
            const statusText = item.status === 'LOST' ? 'PERDIDO' : 'ACHADO';
            
            itemCard.innerHTML = `
                <img src="${imageUrl}" alt="${item.name}" class="item-image">
                <div class="item-info">
                    <h4 class="item-title">${item.name}</h4>
                    <span class="item-status ${statusClass}">${statusText}</span>
                </div>
            `;
            itemCard.onclick = () => showItemDetails(item);
            itemsGrid.appendChild(itemCard);
        });
    };

    // A pesquisa agora chama a função de filtro
    searchInput.addEventListener('input', filterAndRenderItems);

    // Mostra os detalhes do item no modal de detalhes
    const showItemDetails = (item) => {
        selectedItemId = item.id;
        document.getElementById('detailsImage').src = `data:${item.mime_type};base64,${item.photo}`;
        document.getElementById('detailsTitle').textContent = item.name;
        document.getElementById('detailsDescription').textContent = item.description;
        
        editItemBtn.style.display = item.status === 'FOUND' ? 'none' : 'block';
        claimItemBtn.style.display = item.status === 'FOUND' ? 'none' : 'block';
        
        openModal(detailsModal);
    };

    // Lógica para o botão "PERTENCE A MIM" (requisição PATCH para atualizar o status)
    claimItemBtn.onclick = async () => {
        if (!selectedItemId) return;
        
        try {
            const response = await fetch(`${API_URL}/items/${selectedItemId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'FOUND' })
            });
            if (!response.ok) {
                throw new Error('Falha ao atualizar o status do item.');
            }
            alert('Status do item atualizado para ACHADO!');
            closeModal(detailsModal);
            fetchItems();
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao atualizar o item. Tente novamente.');
        }
    };

    // Abre o modal de edição a partir do modal de detalhes
    editItemBtn.onclick = () => {
        closeModal(detailsModal);
        formTitle.textContent = 'EDITAR ITEM';
        submitBtn.textContent = 'ATUALIZAR ITEM';

        const selectedItem = currentItems.find(item => item.id === selectedItemId);
        if (selectedItem) {
            itemName.value = selectedItem.name;
            itemDescription.value = selectedItem.description;
            
            photoLabel.innerHTML = '';
            photoLabel.style.backgroundImage = `url(data:${selectedItem.mime_type};base64,${selectedItem.photo})`;
            photoLabel.style.backgroundSize = 'cover';
            photoLabel.style.backgroundPosition = 'center';
        }

        openModal(formModal);
    };

    // Lógica para o formulário (envio POST ou PATCH)
    itemForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        let requestBody;
        let headers = {};
        const method = selectedItemId ? 'PATCH' : 'POST';
        let url = `${API_URL}/items`;

        if (selectedItemId) {
            // Requisição PATCH para atualizar
            url = `${API_URL}/items/${selectedItemId}`;
            requestBody = JSON.stringify({
                name: itemName.value,
                description: itemDescription.value
            });
            headers['Content-Type'] = 'application/json';
        } else {
            // Requisição POST para criar
            const formData = new FormData();
            formData.append('name', itemName.value);
            formData.append('description', itemDescription.value);

            if (itemPhoto.files.length === 0) {
                alert('Por favor, selecione uma foto para o item.');
                return;
            }
            formData.append('photo', itemPhoto.files[0]);
            requestBody = formData;
        }

        try {
            const response = await fetch(url, {
                method,
                headers,
                body: requestBody
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Falha ao salvar o item. Status: ${response.status} - ${errorText}`);
            }

            alert(`Item ${selectedItemId ? 'atualizado' : 'adicionado'} com sucesso!`);
            closeModal(formModal);
            fetchItems();
        } catch (error) {
            console.error('Erro:', error);
            alert(`Erro ao ${selectedItemId ? 'atualizar' : 'adicionar'} o item. Verifique o console para mais detalhes.`);
        }
    });

    // Pré-visualiza a imagem selecionada no formulário
    itemPhoto.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                photoLabel.innerHTML = '';
                photoLabel.style.backgroundImage = `url(${event.target.result})`;
                photoLabel.style.backgroundSize = 'cover';
                photoLabel.style.backgroundPosition = 'center';
            };
            reader.readAsDataURL(file);
        }
    });

    // Inicia o carregamento dos itens ao carregar a página
    fetchItems();
});