const hre = require("hardhat");
const { items } = require("../src/items.json");

const tokens = (n) => {
  return ethers.utils.parseUnits(n.toString(), "ether");
};

async function main() {
  const [deployer] = await ethers.getSigners();

  const Dappazon = await hre.ethers.getContractFactory("Dappazon");
  const dappazon = await Dappazon.deploy();
  await dappazon.deployed();
  console.log(`✅ Deployed Dappazon Contract at: ${dappazon.address}\n`);

  // Listing Items..
  for (let i = 0; i < items.length; i++) {
    const transaction = await dappazon.connect(deployer).list(
      items[i].id,
      items[i].name,
      items[i].category,
      items[i].image,
      tokens(items[i].price),
      items[i].rating,
      items[i].stock
    );

    const receipt = await transaction.wait(); // wait for mining

    const gasUsed = receipt.gasUsed;
    const gasPrice = receipt.effectiveGasPrice;
    const gasFee = gasUsed.mul(gasPrice);

    console.log(`📦 Listed item ${items[i].id}: ${items[i].name}`);
    console.log("   Gas Used:", gasUsed.toString());
    console.log("   Gas Fee (ETH):", ethers.utils.formatEther(gasFee), "\n");
  }
}

// Run the script
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
