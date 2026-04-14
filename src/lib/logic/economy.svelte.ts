export class EconomyManager {
    money = $state(0.10);
    
    addMoney(amount: number) {
        this.money += Number(amount) || 0;
    }

    spendMoney(amount: number): boolean {
        const numericAmount = Number(amount) || 0;
        if (this.money >= numericAmount) {
            this.money -= numericAmount;
            return true;
        }
        return false;
    }
}

export const economy = new EconomyManager();
if (typeof window !== 'undefined') (window as any).economy = economy;
