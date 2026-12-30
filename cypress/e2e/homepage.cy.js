describe('empty spec', () => {
  it('passes', () => {
    cy.visit('localhost:8081');
  });
});

describe('Database deletion', () => {
  it('submits only the confirmed form after cancelling another deletion', () => {
    const submitted = [];
    cy.intercept('POST', '**', { statusCode: 204 });
    cy.visit('localhost:8081', {
      onBeforeLoad(win) {
        // A single connection may list only one database. Add both forms before jQuery ready.
        win.document.addEventListener('DOMContentLoaded', () => {
          const $ = win.jQuery;
          for (const name of ['Foo', 'Bar']) {
            const form = $('<form>').prependTo('body').on('submit', (event) => {
              event.preventDefault();
              submitted.push(name);
            });
            $('<button>', {
              type: 'button',
              class: 'deleteButton',
              id: 'delete-' + name,
              'data-database-name': name,
              text: name,
            }).appendTo(form);
          }
        });
      },
    });

    cy.get('#delete-Foo').click();
    cy.get('#confirmation-input').should('have.focus').type('Foo');
    cy.contains('#confirm-deletion button', 'Cancel').click();
    cy.get('body').should('not.have.class', 'modal-open');
    cy.then(() => expect(submitted).to.deep.equal([]));

    cy.get('#delete-Bar').click();
    cy.get('#confirmation-input').should('have.focus').clear().type('Bar');
    cy.get('#delete').click();
    cy.then(() => expect(submitted).to.deep.equal(['Bar']));
  });
});
