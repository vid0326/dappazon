const { expect } = require("chai");
const { ethers } = require("hardhat");

let token = (n) => ethers.utils.parseUnits(n.toString(), "ether");

describe("Dappazon", () => {
  let dappazon;
  let deployer, buyer;
  const ID = 1;
  const NAME = "Shoes";
  const CATEGORY = "Clothing";
  const IMAGE =
    "https://ipfs.io/ipfs/QmTYEboq8raiBs7GTUg2yLXB3PMz6HuBNgNfSZBx5Msztg/shoes.jpg";
  const COST = token(1);
  const RATING = 4;
  const STOCK = 5;

  beforeEach(async () => {
    [deployer, buyer] = await ethers.getSigners();

    const Dappazon = await ethers.getContractFactory("Dappazon");
    dappazon = await Dappazon.deploy();
    await dappazon.deployed();
  });

  describe("Deployment", () => {
    it("sets the owner", async () => {
      expect(await dappazon.owner()).to.equal(deployer.address);
    });
  });

  describe("Listing", () => {
    let transaction, receipt;

    beforeEach(async () => {
      transaction = await dappazon
        .connect(deployer)
        .list(ID, NAME, CATEGORY, IMAGE, COST, RATING, STOCK);

      receipt = await transaction.wait();
    });

    it("returns item attributes", async () => {
      const item = await dappazon.items(ID);
      expect(item.id.toNumber()).to.equal(ID);
      expect(item.name).to.equal(NAME);
      expect(item.category).to.equal(CATEGORY);
      expect(item.image).to.equal(IMAGE);
      expect(item.cost).to.equal(COST);
      expect(item.rating.toNumber()).to.equal(RATING);
      expect(item.stock.toNumber()).to.equal(STOCK);
    });

    it("emits List event", async () => {
      await expect(
        dappazon
          .connect(deployer)
          .list(ID, NAME, CATEGORY, IMAGE, COST, RATING, STOCK)
      )
        .to.emit(dappazon, "List")
        .withArgs(NAME, COST, STOCK);
    });

    it("logs gas fee", async () => {
      const gasUsed = receipt.gasUsed;
      const gasPrice = receipt.effectiveGasPrice;
      const gasFee = gasUsed.mul(gasPrice);

      console.log("Gas Used:", gasUsed.toString());
      console.log("Gas Fee (ETH):", ethers.utils.formatEther(gasFee));
    });
  });

  describe("Buying", () => {
    let transaction;

    beforeEach(async () => {
      // List first
      await dappazon
        .connect(deployer)
        .list(ID, NAME, CATEGORY, IMAGE, COST, RATING, STOCK);

      // Then buy
      transaction = await dappazon.connect(buyer).buy(ID, { value: COST });
      await transaction.wait();
    });

    it("updates order count", async () => {
      const result = await dappazon.orderCount(buyer.address);
      expect(result).to.equal(1);
    });

    it("updates contract balance", async () => {
      const result = await ethers.provider.getBalance(dappazon.address);
      expect(result).to.equal(COST);
    });

    it("adds the order", async () => {
      const order = await dappazon.orders(buyer.address, 1);
      expect(order.time).to.be.gt(0);
      expect(order.item.name).to.equal(NAME);
    });

    it("emits Buy event", async () => {
      await expect(transaction).to.emit(dappazon, "Buy");
    });

    it("reduces stock", async () => {
      const item = await dappazon.items(ID);
      expect(item.stock.toNumber()).to.equal(STOCK - 1);
    });
  });

  describe("Withdraw",async()=>{
    let balanceBefore;
    beforeEach(async ()=>{
      let transaction = await dappazon.connect(deployer).list(
        ID,NAME,CATEGORY,IMAGE,COST,RATING,STOCK
      )
      await transaction.wait()
      transaction = await dappazon.connect(buyer).buy(ID,{value:COST})
      await transaction.wait()

      balanceBefore = await ethers.provider.getBalance(deployer.address)
      transaction = await dappazon.connect(deployer).withdraw()
      await transaction.wait()
    }

    )
    it("update the owner balance",async()=>{
      const balanceAfter = await ethers.provider.getBalance(deployer.address)
      expect(balanceAfter).to.be.greaterThan(balanceBefore)
    })
    it("upadtes contract balance",async ()=>{
      const result = await ethers.provider.getBalance(dappazon.address)
      expect(result).to.equal(0)
    })
  })
});
