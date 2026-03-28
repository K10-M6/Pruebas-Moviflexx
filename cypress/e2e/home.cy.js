describe('Moviflex E2E', () => {
    const adminEmail = 'Janierjceron2044@gmail.com';
    const adminPassword = 'Arc11037!';
    const DEFAULT_TIMEOUT = 120000;
    let registeredUserEmail;

    beforeEach(() => {
        cy.viewport(1280, 720);
    });

    it('1. Abrir la página de inicio', () => {
        cy.visit('https://moviflexconreact-production.up.railway.app');
    });

    it('2. Iniciar Sesión y Verificar sesión', () => {
        cy.visit('/login', { timeout: DEFAULT_TIMEOUT });

        cy.get('input[placeholder="Correo electrónico"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .clear()
            .type(adminEmail);

        cy.get('input[placeholder="Contraseña"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .clear()
            .type(adminPassword);

        cy.intercept('POST', '**/api/auth/login').as('loginRequest');

        cy.contains("button", "Iniciar Sesión", { timeout: DEFAULT_TIMEOUT })
            .should("be.enabled")
            .click();

        cy.wait('@loginRequest').its('response.statusCode').should('eq', 200);

        cy.url({ timeout: 30000 }).should('include', '/dashboard/home');
        cy.get('#dropdown-user', { timeout: DEFAULT_TIMEOUT }).should('be.visible');
    });

    it('3. Realizar un registro mediante un formulario', () => {
        cy.viewport(1280, 720);
        cy.visit('/register', { timeout: DEFAULT_TIMEOUT });

        registeredUserEmail = `test_ai_${Date.now()}@example.com`;
        cy.get('input[placeholder="Correo Electrónico"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type(registeredUserEmail);

        cy.contains("button", "Enviar Código", { timeout: DEFAULT_TIMEOUT }).click();

        cy.intercept("POST", "**/api/auth/verify-pre-otp", {
            statusCode: 200,
            body: { mensaje: "Verificación exitosa (mock Cypress)" },
        }).as("verifyOtp");


        cy.intercept("POST", "**/api/auth/registro", {
            statusCode: 200,
            body: { mensaje: "Registro exitoso (mock Cypress)" },
        }).as("registro");

        cy.get('input[placeholder="000000"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type("123456");

        cy.contains("button", "Verificar Email", { timeout: DEFAULT_TIMEOUT }).click();
        cy.wait("@verifyOtp");


        cy.get('input[placeholder="Nombre Completo"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type("Test User AI");

        cy.get('input[placeholder="Teléfono"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type("3001234567");

        cy.get('input[placeholder="Nombre del Contacto de Emergencia"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type("Emergencia Test");

        cy.get('input[placeholder="Número de Emergencia"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type("3009998877");

        cy.contains("button", "Siguiente", { timeout: DEFAULT_TIMEOUT }).click();

        cy.window().then((win) => {
            const fakeStream = new win.MediaStream();
            const fakeTrack = { stop: () => {}, enabled: true, kind: "video" };
            cy.stub(fakeStream, "getTracks").returns([fakeTrack]);
            if (!win.navigator.mediaDevices) {
                win.navigator.mediaDevices = { getUserMedia: () => Promise.resolve(fakeStream) };
            } else {
                cy.stub(win.navigator.mediaDevices, "getUserMedia").resolves(fakeStream);
            }
            cy.stub(win.HTMLCanvasElement.prototype, "toDataURL").returns(
                "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFgwJ/lmXcSgAAAABJRU5ErkJggg=="
            );
        });

        cy.contains("button", "Tomar Foto", { timeout: DEFAULT_TIMEOUT }).click();
        cy.contains("button", "Capturar", { timeout: DEFAULT_TIMEOUT }).click();

        cy.contains("¡Foto tomada!", { timeout: DEFAULT_TIMEOUT }).should("be.visible");
        cy.contains("button", "Siguiente", { timeout: DEFAULT_TIMEOUT }).click();

        // Paso 4: Contraseña
        cy.get('input[placeholder="Contraseña"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .type("TestPass123!");

        cy.contains("button", "Siguiente", { timeout: DEFAULT_TIMEOUT }).click();

        // Paso 5: Términos + Finalizar
        cy.get('input[type="checkbox"]', { timeout: DEFAULT_TIMEOUT }).check();

        cy.contains("button", "Finalizar", { timeout: DEFAULT_TIMEOUT }).click();

        cy.wait("@registro");
        cy.url({ timeout: 30000 }).should("include", "/login");
    });

    it('4. Consultar un elemento registrado (Admin Usuarios)', () => {
        cy.visit('/login', { timeout: DEFAULT_TIMEOUT });
        
        cy.get('input[placeholder="Correo electrónico"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .clear()
            .type(adminEmail);
            
        cy.get('input[placeholder="Contraseña"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .clear()
            .type(adminPassword);
        
        cy.intercept('POST', '**/api/auth/login').as('adminLogin');
        
        cy.contains("button", "Iniciar Sesión", { timeout: DEFAULT_TIMEOUT })
            .should("be.enabled")
            .click();
            
        cy.wait('@adminLogin').its('response.statusCode').should('eq', 200);
        cy.url({ timeout: 30000 }).should('include', '/dashboard/home');

        cy.visit('/admin/usuarios', { timeout: DEFAULT_TIMEOUT });

        cy.get('table', { timeout: DEFAULT_TIMEOUT }).should('be.visible');
        cy.contains('td', 'bounty2044@gmail.com', { timeout: DEFAULT_TIMEOUT }).should('be.visible');
    });
    it('5. Cerrar la sesión', () => {
        cy.visit('/login', { timeout: DEFAULT_TIMEOUT });
        
        cy.get('input[placeholder="Correo electrónico"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .clear()
            .type(adminEmail);
            
        cy.get('input[placeholder="Contraseña"]', { timeout: DEFAULT_TIMEOUT })
            .should("be.visible")
            .clear()
            .type(adminPassword);
            
        cy.contains("button", "Iniciar Sesión", { timeout: DEFAULT_TIMEOUT })
            .should("be.enabled")
            .click();

        cy.url({ timeout: 30000 }).should('include', '/dashboard/home');

        cy.get('#dropdown-user', { timeout: DEFAULT_TIMEOUT }).should('be.visible').click();

        cy.contains("Cerrar sesión", { timeout: DEFAULT_TIMEOUT }).click();

        cy.url({ timeout: 30000 }).should('include', 'moviflexconreact-production.up.railway.app');
        cy.url().should('not.include', '/dashboard');
    });
    it('Ejemplo con captura automática', () => {
        cy.visit('/login')
        cy.get('input[placeholder="Correo electrónico"]').type('test@example.com')
        
        // Tomar captura de pantalla automática
        cy.screenshot('login-paso-1')
        
        cy.contains('button', 'Iniciar Sesión').click()
        
        // Otra captura después del clic
        cy.screenshot('login-paso-2')
    })
});