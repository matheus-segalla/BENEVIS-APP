import React from "react";

const BudgetList = ({ onEditOrcamento }: { onEditOrcamento: () => void }) => {
    return (
        <div className="text-muted-foreground">
            Nenhum orçamento encontrado. {/* Depois aqui virá a listagem de verdade */}
            <div>
                <button onClick={onEditOrcamento} className="underline text-sm text-blue-500">
                    Testar abrir formulário
                </button>
            </div>
        </div>
    );
};

export default BudgetList;
