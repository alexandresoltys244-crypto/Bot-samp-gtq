const { 
    Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, 
    EmbedBuilder, StringSelectMenuBuilder, ChannelSelectMenuBuilder, 
    ChannelType, PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, InteractionType 
} = require('discord.js');

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

// --- CONFIGURAÇÕES DO BOT ---
const TOKEN = "9af9b001426333db39f650b22aa9720b56527e44bc78dc6d940f82b0daddcfd5"; 

let db = {
    nomeBot: "TicketHUB",
    cor: "#2b2d31",
    bannerPerfil: null,
    bannerEmbed: "https://i.imgur.com/your-banner.png",
    canalTicket: null,
    canalLogs: null,
    categoria: null,
    cargosStaff: [] 
};

client.once('ready', () => {
    console.log(`✅ ${db.nomeBot} Online no Celular!`);
    client.application.commands.set([{ name: 'configticket', description: 'Abre o painel de configuração completo' }]);
});

client.on('interactionCreate', async (interaction) => {

    // 1. O PAINEL DE CONFIGURAÇÃO (IGUAL AOS PRINTS)
    if (interaction.isChatInputCommand() && interaction.commandName === 'configticket') {
        const embed = new EmbedBuilder()
            .setColor(db.cor)
            .setTitle(`Painel Geral do ${db.nomeBot} ⚙️`)
            .setDescription('Configure seu bot de ticket!\n\n— Personalize nomes, ícones, banners e canais.\n— Defina permissões para sua staff.')
            .setImage(db.bannerEmbed);

        // Linha 1: Visual (Igual foto 39644)
        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('cfg_nome').setLabel('Nome do Bot').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_icone').setLabel('Trocar Ícone').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_banner_p').setLabel('Trocar Banner (Perfil)').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_cor').setLabel('Cor da Embed').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_banner_e').setLabel('Banner (Embed)').setStyle(ButtonStyle.Secondary)
        );

        // Linha 2: Textos e Canais
        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('cfg_titulo').setLabel('Título').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_desc').setLabel('Descrição Ticket').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_btn_nome').setLabel('Nome do botão').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_canal').setLabel('Canal Ticket').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_logs').setLabel('Canal LOGS').setStyle(ButtonStyle.Secondary)
        );

        // Linha 3: Ações Finais
        const row3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('cfg_acao').setLabel('Ação Abrir Ticket').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_categoria').setLabel('Categoria Tickets').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('cfg_perms').setLabel('Permissões').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('enviar_painel').setLabel('Enviar Ticket').setStyle(ButtonStyle.Success)
        );

        await interaction.reply({ embeds: [embed], components: [row1, row2, row3], ephemeral: true });
    }

    // 2. SELEÇÃO DE CANAIS E CATEGORIAS (IGUAL FOTO 39656)
    if (interaction.isButton() && ['cfg_canal', 'cfg_logs', 'cfg_categoria'].includes(interaction.customId)) {
        const isCat = interaction.customId === 'cfg_categoria';
        const select = new ChannelSelectMenuBuilder()
            .setCustomId(`select_${interaction.customId}`)
            .setPlaceholder(isCat ? 'Escolha uma categoria...' : 'Escolha um canal de texto...')
            .addChannelTypes(isCat ? ChannelType.GuildCategory : ChannelType.GuildText);

        await interaction.reply({ content: 'Selecione a opção desejada:', components: [new ActionRowBuilder().addComponents(select)], ephemeral: true });
    }

    if (interaction.isChannelSelectMenu()) {
        const id = interaction.values[0];
        if (interaction.customId === 'select_cfg_canal') db.canalTicket = id;
        if (interaction.customId === 'select_cfg_logs') db.canalLogs = id;
        if (interaction.customId === 'select_cfg_categoria') db.categoria = id;
        await interaction.update({ content: `✅ Configuração salva no ID: \`${id}\``, components: [] });
    }

    // 3. PERMISSÕES (MODAL IGUAL FOTO 39663)
    if (interaction.isButton() && interaction.customId === 'cfg_perms') {
        const modal = new ModalBuilder().setCustomId('modal_perms').setTitle('Configurar Permissões');
        const input = new TextInputBuilder()
            .setCustomId('cargos_input')
            .setLabel("IDs de cargos Staff (separe por vírgula)")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder("Ex: 1029384756, 5647382910")
            .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(input));
        await interaction.showModal(modal);
    }

    if (interaction.type === InteractionType.ModalSubmit && interaction.customId === 'modal_perms') {
        db.cargosStaff = interaction.fields.getTextInputValue('cargos_input').split(',').map(i => i.trim());
        await interaction.reply({ content: '✅ Permissões de Staff atualizadas!', ephemeral: true });
    }

    // 4. ENVIAR O PAINEL DE TICKET
    if (interaction.isButton() && interaction.customId === 'enviar_painel') {
        if (!db.canalTicket) return interaction.reply({ content: '❌ Configure o Canal do Ticket primeiro!', ephemeral: true });

        const canal = client.channels.cache.get(db.canalTicket);
        const embed = new EmbedBuilder()
            .setColor(db.cor)
            .setTitle('ABRA SEU TICKET')
            .setDescription('Escolha uma opção no menu abaixo para falar com o suporte.')
            .setImage(db.bannerEmbed);

        const menu = new StringSelectMenuBuilder()
            .setCustomId('menu_user')
            .setPlaceholder('Escolha um template...')
            .addOptions([
                { label: 'Duvida', value: 'duvida', emoji: '❓' },
                { label: 'Ajuda', value: 'ajuda', emoji: '🛠️' },
                { label: 'Denuncia', value: 'denuncia', emoji: '⚠️' }
            ]);

        await canal.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
        await interaction.reply({ content: '✅ Painel enviado!', ephemeral: true });
    }

    // 5. ABERTURA E EXCLUSÃO (5 SEGUNDOS)
    if (interaction.isStringSelectMenu() && interaction.customId === 'menu_user') {
        const overwrites = [
            { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
        ];
        db.cargosStaff.forEach(id => overwrites.push({ id: id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }));

        const channel = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.username}`,
            type: ChannelType.GuildText,
            parent: db.categoria,
            permissionOverwrites: overwrites
        });

        const btns = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('close_tk').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger),
            new ButtonBuilder().setCustomId('claim_tk').setLabel('Assumir Ticket').setStyle(ButtonStyle.Primary)
        );

        await channel.send({ content: `${interaction.user} Bem-vindo!`, components: [btns] });
        await interaction.reply({ content: `✅ Criado em ${channel}`, ephemeral: true });
    }

    if (interaction.isButton() && interaction.customId === 'close_tk') {
        let seg = 5;
        const reply = await interaction.reply({ content: `⚠️ Deletando canal em **${seg}s**...`, fetchReply: true });

        const timer = setInterval(() => {
            seg--;
            if (seg <= 0) {
                clearInterval(timer);
                interaction.channel.delete().catch(() => {});
            } else {
                interaction.editReply(`⚠️ Deletando canal em **${seg}s**...`);
            }
        }, 1000);
    }
});

client.login(TOKEN);
